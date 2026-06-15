const crypto = require('crypto');
const TicketModel = require('../models/TicketModel');
const { CommentModel, AttachmentModel } = require('../models/CommentModel');
const NotificationModel = require('../models/NotificationModel');
const UserModel = require('../models/UserModel');
const { DepartmentModel, CategoryModel } = require('../models/DepartmentModel');
const {
    sendTicketCreatedEmail,
    sendStatusUpdateEmail,
    sendTicketAssignedEmail
} = require('../utils/emailService');
const { sanitizeInput } = require('../utils/validators');
const { logActivity, getTicketActivity } = require('../utils/activityLogger');
const { emitToUser, emitToTicket } = require('../socket');
const {
    ValidationError,
    NotFoundError,
    ForbiddenError
} = require('../utils/errorHandler');

const normalizeCategoryName = (value) => (value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const normalizeIssueGroup = (value) => (value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const hardwareNetworkingCategories = new Set([
    'desktop / laptop issues',
    'printer & scanner problems',
    'monitor / display issues',
    'keyboard, mouse & peripherals',
    'server hardware failures',
    'office telephone issues',
    'internet / wifi not working',
    'vpn access issues',
    'network drive / file share problems',
    'firewall & security appliances',
    'switch / router failures',
    'software installation / uninstallation',
    'application crashes / errors',
    'os issues (windows / macos / linux)',
    'os issues (windows/macos/linux)',
    'software licensing',
    'updates & patches',
    // Legacy aliases already present in the project
    'hardware issue',
    'printer issues',
    'network issue',
    'vpn issues'
]);

const softwareSystemCategories = new Set([
    'endorsement processing issues',
    'policy creation / configuration',
    'database issues (errors, queries, access, corruption)',
    'database errors or access issues',
    'system integration issues',
    'system integration failures',
    'backend / api failures',
    'reporting & data export issues',
    'core business application issues',
    // Legacy aliases already present in the project
    'software issue',
    'system access',
    'email support'
]);

const getAgentTypeForCategory = (categoryName, issueGroup) => {
    const normalizedGroup = normalizeIssueGroup(issueGroup);

    if (['hw', 'sw', 'net', 'hardware', 'software & os', 'software and os', 'network & connectivity', 'network and connectivity'].includes(normalizedGroup)) {
        return 'Hardware/Networking';
    }

    if (['sys', 'system & policy', 'system and policy'].includes(normalizedGroup)) {
        return 'Software/System';
    }

    const normalizedCategory = normalizeCategoryName(categoryName);

    if (hardwareNetworkingCategories.has(normalizedCategory)) {
        return 'Hardware/Networking';
    }

    if (softwareSystemCategories.has(normalizedCategory)) {
        return 'Software/System';
    }

    return 'Software/System';
};

const pickAutoAssignmentAgent = async (ticket, agents, targetAgentType) => {
    if (!agents.length) {
        return null;
    }

    const assignmentLoad = await TicketModel.getAssignmentLoad(
        agents.map((agent) => Number(agent.id))
    );

    const rankedAgents = agents
        .map((agent, index) => {
            const score = [
                agent.agent_type === targetAgentType ? 3 : 0,
                ticket.department_id && Number(agent.department_id) === Number(ticket.department_id) ? 1 : 0
            ].reduce((total, value) => total + value, 0);

            return {
                agent,
                index,
                score,
                load: assignmentLoad.get(Number(agent.id)) || 0
            };
        })
        .sort((left, right) => (
            right.score - left.score ||
            left.load - right.load ||
            left.index - right.index
        ));

    return rankedAgents[0]?.agent || null;
};

const canAccessTicket = (user, ticket) => {
    if (user.role === 'admin') {
        return true;
    }

    if (user.role === 'customer') {
        return Number(ticket.customer_id) === Number(user.id);
    }

    if (user.role === 'agent') {
        return (
            Number(ticket.assigned_agent_id) === Number(user.id) ||
            (!ticket.assigned_agent_id && Number(ticket.department_id) === Number(user.departmentId))
        );
    }

    return false;
};

const normalizeLookupValue = (value) => (value || '').toString().trim().toLowerCase();

const findCategoryId = async (categoryName) => {
    const normalized = normalizeLookupValue(categoryName);

    const categoryMap = new Map([
        ['hardware issue', 'Hardware Issue'],
        ['software issue', 'Software Issue'],
        ['network / connectivity', 'Network Issue'],
        ['network issue', 'Network Issue'],
        ['email / communication', 'Email Support'],
        ['email support', 'Email Support'],
        ['printer / peripheral', 'Printer Issues'],
        ['printer issues', 'Printer Issues'],
        ['account / access', 'System Access'],
        ['system access', 'System Access'],
        ['other', 'Other'],
        ['vpn issues', 'VPN Issues'],
        ['vpn issue', 'VPN Issues']
    ]);

    const lookupName = categoryMap.get(normalized) || categoryName;
    const categories = await CategoryModel.findAll(true);
    const matched = categories.find((category) => normalizeLookupValue(category.name) === normalizeLookupValue(lookupName));
    return matched ? matched.id : null;
};

const findDepartmentId = async (branchName, officeDepartment) => {
    const normalizedBranch = normalizeLookupValue(branchName);
    const normalizedDept = normalizeLookupValue(officeDepartment);

    if (normalizedBranch === 'head office branch' && officeDepartment) {
        const department = await DepartmentModel.findAll(true);
        const matched = department.find((dept) => normalizeLookupValue(dept.name) === normalizedDept);
        return matched ? matched.id : null;
    }

    const departments = await DepartmentModel.findAll(true);
    const matchedBranch = departments.find((dept) => normalizeLookupValue(dept.name) === normalizedBranch);
    return matchedBranch ? matchedBranch.id : null;
};

const getOrCreateCustomer = async ({ fullName, email, phone, departmentId }) => {
    const normalizedEmail = email.toString().trim().toLowerCase();
    let user = await UserModel.findByEmail(normalizedEmail, { includeInactive: true });

    if (!user) {
        const [firstName, ...rest] = fullName.trim().split(' ');
        const lastName = rest.length ? rest.join(' ') : 'Customer';
        const password = crypto.randomBytes(12).toString('hex');

        user = await UserModel.create({
            firstName: firstName || 'Guest',
            lastName,
            email: normalizedEmail,
            password,
            role: 'customer',
            departmentId,
            phone: phone || null,
            status: 'active'
        });
    }

    return user;
};

const createAndEmitNotification = async ({ userId, ticketId, title, message, notificationType }) => {
    const notification = await NotificationModel.create({
        userId,
        ticketId,
        title,
        message,
        notificationType
    });

    emitToUser(userId, 'notification:new', notification);
    return notification;
};

exports.createPublicTicket = async (req, res, next) => {
    try {
        const {
            fullName,
            email,
            phone,
            branch,
            department,
            title,
            category,
            description,
            priority = 'medium'
        } = req.body;

        if (!fullName || !email || !branch || !title || !description || !category) {
            throw new ValidationError('Full name, email, branch, title, description, and category are required');
        }

        const departmentId = await findDepartmentId(branch, department);
        const categoryId = await findCategoryId(category);

        if (!categoryId) {
            throw new ValidationError('Invalid category selected');
        }

        const customer = await getOrCreateCustomer({
            fullName,
            email,
            phone,
            departmentId
        });

        let ticket = await TicketModel.create({
            title: sanitizeInput(title),
            description: sanitizeInput(description),
            categoryId,
            priority,
            customerId: customer.id,
            departmentId
        });

        const attachments = [];
        if (Array.isArray(req.files) && req.files.length) {
            for (const file of req.files) {
                const attachment = await AttachmentModel.create({
                    ticketId: ticket.id,
                    userId: customer.id,
                    fileName: file.originalname,
                    filePath: file.path,
                    fileSize: file.size,
                    fileType: file.originalname.split('.').pop(),
                    mimeType: file.mimetype,
                    uploadedById: customer.id
                });
                attachments.push(attachment);
            }
        }

        await logActivity({
            userId: customer.id,
            action: 'ticket_created',
            entityType: 'ticket',
            entityId: ticket.id,
            newValues: { title: ticket.title, status: ticket.status },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_created', ticket });

        try {
            await sendTicketCreatedEmail(customer.email, ticket);
        } catch (emailError) {
            console.error('Failed to send ticket creation email:', emailError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: {
                ...ticket,
                attachments
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.createTicket = async (req, res, next) => {
    try {
        const { title, description, categoryId, priority = 'medium', departmentId, issueType, issueGroup } = req.body;

        if (!title || !description || !categoryId) {
            throw new ValidationError('Title, description, and category are required');
        }

        let ticket = await TicketModel.create({
            title: sanitizeInput(title),
            description: sanitizeInput(description),
            categoryId,
            priority,
            customerId: req.user.id,
            departmentId
        });

        const attachments = [];
        if (Array.isArray(req.files) && req.files.length) {
            for (const file of req.files) {
                const attachment = await AttachmentModel.create({
                    ticketId: ticket.id,
                    userId: req.user.id,
                    fileName: file.originalname,
                    filePath: file.path,
                    fileSize: file.size,
                    fileType: file.originalname.split('.').pop(),
                    mimeType: file.mimetype,
                    uploadedById: req.user.id
                });
                attachments.push(attachment);
            }
        }

        await logActivity({
            userId: req.user.id,
            action: 'ticket_created',
            entityType: 'ticket',
            entityId: ticket.id,
            newValues: { title: ticket.title, status: ticket.status },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        await createAndEmitNotification({
            userId: req.user.id,
            ticketId: ticket.id,
            title: 'Ticket created',
            message: `${ticket.ticket_number} has been created successfully.`,
            notificationType: 'ticket_created'
        });

        const agents = await UserModel.findAllAgents();
        const categoryName = issueType || ticket.category || ticket.category_name;
        const targetAgentType = getAgentTypeForCategory(categoryName, issueGroup);
        const selectedAgent = await pickAutoAssignmentAgent(ticket, agents, targetAgentType);

        if (selectedAgent) {
            ticket = await TicketModel.assignToAgent(ticket.id, selectedAgent.id);
            const routedQueueLabel = selectedAgent.agent_type || targetAgentType;

            await logActivity({
                userId: req.user.id,
                action: 'ticket_auto_assigned',
                entityType: 'ticket',
                entityId: ticket.id,
                oldValues: { assigned_agent_id: null, status: 'open' },
                newValues: {
                    assigned_agent_id: Number(selectedAgent.id),
                    status: ticket.status
                },
                ipAddress: req.ip,
                userAgent: req.get('user-agent')
            });

            await createAndEmitNotification({
                userId: selectedAgent.id,
                ticketId: ticket.id,
                title: 'Ticket assigned',
                message: `${ticket.ticket_number} has been routed to your ${routedQueueLabel} queue.`,
                notificationType: 'ticket_assigned'
            });

            await createAndEmitNotification({
                userId: ticket.customer_id,
                ticketId: ticket.id,
                title: 'Agent assigned',
                message: `${ticket.assigned_agent_name || 'A support agent'} has been assigned to ${ticket.ticket_number}.`,
                notificationType: 'ticket_assigned'
            });

            try {
                await sendTicketAssignedEmail(selectedAgent.email, ticket, ticket.customer_name);
            } catch (emailError) {
                console.error('Failed to send assignment email:', emailError.message);
            }
        }


       emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_created', ticket });

        try {
            await sendTicketCreatedEmail(customer.email, ticket);
        } catch (emailError) {
            console.error('Failed to send ticket creation email:', emailError.message);
        }

        // ===== AUTO-ASSIGNMENT =====
        try {
            const agents = await UserModel.findAllAgents();
            const targetAgentType = getAgentTypeForCategory(category, null);
            const selectedAgent = await pickAutoAssignmentAgent(ticket, agents, targetAgentType);

            if (selectedAgent) {
                ticket = await TicketModel.assignToAgent(ticket.id, selectedAgent.id);

                await logActivity({
                    userId: customer.id,
                    action: 'ticket_auto_assigned',
                    entityType: 'ticket',
                    entityId: ticket.id,
                    oldValues: { assigned_agent_id: null },
                    newValues: { assigned_agent_id: Number(selectedAgent.id) },
                    ipAddress: req.ip,
                    userAgent: req.get('user-agent')
                });

                await createAndEmitNotification({
                    userId: selectedAgent.id,
                    ticketId: ticket.id,
                    title: 'New ticket assigned',
                    message: `${ticket.ticket_number} has been routed to your queue.`,
                    notificationType: 'ticket_assigned'
                });

                try {
                    await sendTicketAssignedEmail(selectedAgent.email, ticket, fullName);
                } catch (emailError) {
                    console.error('Failed to send assignment email:', emailError.message);
                }
            }
        } catch (assignError) {
            console.error('Auto-assignment failed:', assignError.message);
        }
        // ===== END AUTO-ASSIGNMENT =====

        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: {
                ...ticket,
                attachments
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.getTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to view this ticket');
        }

        const includeInternal = req.user.role !== 'customer';
        const [comments, attachments, activity] = await Promise.all([
            CommentModel.findByTicket(ticketId, includeInternal),
            AttachmentModel.findByTicket(ticketId),
            getTicketActivity(ticketId)
        ]);

        res.json({
            success: true,
            data: {
                ...ticket,
                comments,
                attachments,
                activity
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllTickets = async (req, res, next) => {
    try {
        const result = await TicketModel.findVisibleToUser(req.user, req.query);
        res.json({
            success: true,
            data: result.tickets,
            pagination: result.pagination
        });
    } catch (error) {
        next(error);
    }
};

exports.updateTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to update this ticket');
        }

        const updateData = {};
        if (req.body.title) updateData.title = sanitizeInput(req.body.title);
        if (req.body.description) updateData.description = sanitizeInput(req.body.description);
        if (req.body.priority) updateData.priority = req.body.priority;

        if (req.user.role !== 'customer') {
            if (req.body.status) updateData.status = req.body.status;
            if (req.body.categoryId) updateData.category_id = req.body.categoryId;
            if (req.body.departmentId !== undefined) updateData.department_id = req.body.departmentId;
            if (req.body.resolutionNotes !== undefined) updateData.resolution_notes = sanitizeInput(req.body.resolutionNotes || '');
        }

        if (req.user.role === 'customer' && req.body.status) {
            throw new ForbiddenError('Customers cannot update ticket status');
        }

        const updatedTicket = await TicketModel.update(ticketId, updateData);

        await logActivity({
            userId: req.user.id,
            action: 'ticket_updated',
            entityType: 'ticket',
            entityId: ticket.id,
            oldValues: {
                status: ticket.status,
                priority: ticket.priority,
                title: ticket.title
            },
            newValues: {
                status: updatedTicket.status,
                priority: updatedTicket.priority,
                title: updatedTicket.title
            },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        if (updateData.status && updateData.status !== ticket.status) {
            await createAndEmitNotification({
                userId: ticket.customer_id,
                ticketId: ticket.id,
                title: 'Ticket status updated',
                message: `${ticket.ticket_number} is now ${updateData.status.replaceAll('_', ' ')}.`,
                notificationType: 'status_updated'
            });

            try {
                await sendStatusUpdateEmail(ticket.customer_email, ticket, updateData.status);
            } catch (emailError) {
                console.error('Failed to send status email:', emailError.message);
            }
        }

        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_updated', ticket: updatedTicket });

        res.json({
            success: true,
            message: 'Ticket updated successfully',
            data: updatedTicket
        });
    } catch (error) {
        next(error);
    }
};

exports.assignTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const { agentId } = req.body;

        if (!agentId) {
            throw new ValidationError('Agent ID is required');
        }

        const [ticket, agent] = await Promise.all([
            TicketModel.findById(ticketId),
            UserModel.findById(agentId)
        ]);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!agent || agent.role !== 'agent') {
            throw new NotFoundError('Agent');
        }

        const assignedTicket = await TicketModel.assignToAgent(ticketId, agentId);

        await logActivity({
            userId: req.user.id,
            action: 'ticket_assigned',
            entityType: 'ticket',
            entityId: ticket.id,
            oldValues: { assigned_agent_id: ticket.assigned_agent_id },
            newValues: { assigned_agent_id: Number(agentId) },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        await createAndEmitNotification({
            userId: agentId,
            ticketId: ticket.id,
            title: 'Ticket assigned',
            message: `${ticket.ticket_number} has been assigned to you.`,
            notificationType: 'ticket_assigned'
        });

        await createAndEmitNotification({
            userId: ticket.customer_id,
            ticketId: ticket.id,
            title: 'Agent assigned',
            message: `An agent has been assigned to ${ticket.ticket_number}.`,
            notificationType: 'ticket_assigned'
        });

        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_assigned', ticket: assignedTicket });

        try {
            await sendTicketAssignedEmail(agent.email, ticket, ticket.customer_name);
        } catch (emailError) {
            console.error('Failed to send assignment email:', emailError.message);
        }

        res.json({
            success: true,
            message: 'Ticket assigned successfully',
            data: assignedTicket
        });
    } catch (error) {
        next(error);
    }
};

exports.acceptTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (req.user.role !== 'agent' && req.user.role !== 'admin') {
            throw new ForbiddenError('Only support staff can accept tickets');
        }

        if (
            req.user.role === 'agent' &&
            Number(ticket.department_id) !== Number(req.user.departmentId) &&
            Number(ticket.assigned_agent_id) !== Number(req.user.id)
        ) {
            throw new ForbiddenError('This ticket is outside your support queue');
        }

        const acceptedTicket = await TicketModel.acceptTicket(ticketId, req.user.id);

        await logActivity({
            userId: req.user.id,
            action: 'ticket_accepted',
            entityType: 'ticket',
            entityId: ticket.id,
            oldValues: { status: ticket.status, assigned_agent_id: ticket.assigned_agent_id },
            newValues: { status: 'in_progress', assigned_agent_id: req.user.id },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        await createAndEmitNotification({
            userId: ticket.customer_id,
            ticketId: ticket.id,
            title: 'Ticket in progress',
            message: `${ticket.ticket_number} is now being handled by support.`,
            notificationType: 'ticket_accepted'
        });

        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_accepted', ticket: acceptedTicket });

        res.json({
            success: true,
            message: 'Ticket accepted successfully',
            data: acceptedTicket
        });
    } catch (error) {
        next(error);
    }
};

exports.closeTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const { resolutionNotes } = req.body;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (req.user.role === 'customer') {
            throw new ForbiddenError('Customers cannot close tickets');
        }

        if (req.user.role === 'agent' && Number(ticket.assigned_agent_id) !== Number(req.user.id)) {
            throw new ForbiddenError('Only the assigned agent can close this ticket');
        }

        const closedTicket = await TicketModel.closeTicket(
            ticketId,
            sanitizeInput(resolutionNotes || '')
        );

        await logActivity({
            userId: req.user.id,
            action: 'ticket_closed',
            entityType: 'ticket',
            entityId: ticket.id,
            oldValues: { status: ticket.status },
            newValues: { status: 'closed' },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        await createAndEmitNotification({
            userId: ticket.customer_id,
            ticketId: ticket.id,
            title: 'Ticket closed',
            message: `${ticket.ticket_number} has been closed.`,
            notificationType: 'ticket_closed'
        });

        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_closed', ticket: closedTicket });

        res.json({
            success: true,
            message: 'Ticket closed successfully',
            data: closedTicket
        });
    } catch (error) {
        next(error);
    }
};

exports.getStatistics = async (req, res, next) => {
    try {
        const stats = await TicketModel.getStatistics();
        res.json({ success: true, data: stats });
    } catch (error) {
        next(error);
    }
};

exports.getDashboardSummary = async (req, res, next) => {
    try {
        const summary = await TicketModel.getDashboardSummary(req.user);
        const unreadCount = await NotificationModel.getUnreadCount(req.user.id);

        res.json({
            success: true,
            data: {
                ...summary,
                unreadNotifications: unreadCount
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.getTicketHistory = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to view this history');
        }

        const activity = await getTicketActivity(ticketId);

        res.json({
            success: true,
            data: activity
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteTicket = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        await TicketModel.delete(ticketId);

        await logActivity({
            userId: req.user.id,
            action: 'ticket_deleted',
            entityType: 'ticket',
            entityId: ticket.id,
            oldValues: { ticket_number: ticket.ticket_number, title: ticket.title },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        res.json({
            success: true,
            message: 'Ticket deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
