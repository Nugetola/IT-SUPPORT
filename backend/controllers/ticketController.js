const TicketModel = require('../models/TicketModel');
const { CommentModel, AttachmentModel } = require('../models/CommentModel');
const NotificationModel = require('../models/NotificationModel');
const UserModel = require('../models/UserModel');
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

exports.createTicket = async (req, res, next) => {
    try {
        const { title, description, categoryId, priority = 'medium', departmentId } = req.body;

        if (!title || !description || !categoryId) {
            throw new ValidationError('Title, description, and category are required');
        }

        const ticket = await TicketModel.create({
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

        // Route the new ticket to the correct support agent pool based on category.
        // - Hardware/Networking: Network/Hardware-related categories (e.g., Network Issue, Hardware Issue, Printer Issues)
        // - Software/System: Software-related categories (e.g., Software Issue, Email Support, System Access, VPN Issues)
        if (ticket.department_id) {
            const agents = await UserModel.findAllAgents();

            const categoryToAgentType = {
                // Hardware / Networking
                2: 'Hardware/Networking', // Hardware Issue
                3: 'Hardware/Networking', // Network Issue
                7: 'Hardware/Networking', // Printer Issues

                // Software / System
                1: 'Software/System', // Software Issue
                4: 'Software/System', // System Access
                5: 'Software/System', // Email Support
                6: 'Software/System', // VPN Issues

                // Fallback
                8: 'Software/System' // Other
            };

            const targetAgentType = categoryToAgentType[Number(ticket.category_id)] || 'Software/System';

            await Promise.all(
                agents
                    .filter(
                        (agent) =>
                            Number(agent.department_id) === Number(ticket.department_id) &&
                            agent.agent_type === targetAgentType
                    )
                    .map((agent) => createAndEmitNotification({
                        userId: agent.id,
                        ticketId: ticket.id,
                        title: 'New department ticket',
                        message: `${ticket.ticket_number} is waiting in your ${targetAgentType} queue.`,
                        notificationType: 'ticket_queue'
                    }))
            );
        }


        emitToTicket(ticket.id, 'ticket:updated', { type: 'ticket_created', ticket });

        try {
            await sendTicketCreatedEmail(req.user.email, ticket);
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
