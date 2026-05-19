const path = require('path');
const fs = require('fs');
const { CommentModel, AttachmentModel } = require('../models/CommentModel');
const TicketModel = require('../models/TicketModel');
const NotificationModel = require('../models/NotificationModel');
const { sanitizeInput } = require('../utils/validators');
const { logActivity } = require('../utils/activityLogger');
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
        return Number(ticket.assigned_agent_id) === Number(user.id) ||
            (!ticket.assigned_agent_id && Number(ticket.department_id) === Number(user.departmentId));
    }

    return false;
};

const notify = async (payload) => {
    const notification = await NotificationModel.create(payload);
    emitToUser(payload.userId, 'notification:new', notification);
    return notification;
};

exports.addComment = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const { commentText, isSolution = false, isInternal = false } = req.body;

        if (!commentText) {
            throw new ValidationError('Comment text is required');
        }

        const ticket = await TicketModel.findById(ticketId);
        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to comment on this ticket');
        }

        if ((isSolution || isInternal) && req.user.role === 'customer') {
            throw new ForbiddenError('Customers cannot create internal or solution notes');
        }

        const comment = await CommentModel.create({
            ticketId,
            userId: req.user.id,
            commentText: sanitizeInput(commentText),
            isSolution: Boolean(isSolution) && req.user.role !== 'customer',
            isInternal: Boolean(isInternal) && req.user.role !== 'customer'
        });

        await logActivity({
            userId: req.user.id,
            action: 'comment_added',
            entityType: 'comment',
            entityId: comment.id,
            newValues: {
                ticketId: Number(ticketId),
                isInternal: comment.is_internal,
                isSolution: comment.is_solution
            },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        if (req.user.role === 'customer' && ticket.assigned_agent_id) {
            await notify({
                userId: ticket.assigned_agent_id,
                ticketId,
                title: 'New customer reply',
                message: `${ticket.ticket_number} has a new customer message.`,
                notificationType: 'comment_added'
            });
        }

        if (req.user.role !== 'customer' && !comment.is_internal) {
            await notify({
                userId: ticket.customer_id,
                ticketId,
                title: 'New support reply',
                message: `${ticket.ticket_number} has a new response from support.`,
                notificationType: 'agent_response'
            });
        }

        emitToTicket(ticketId, 'message:new', {
            ticketId: Number(ticketId),
            comment
        });

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: comment
        });
    } catch (error) {
        next(error);
    }
};

exports.getComments = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to view comments on this ticket');
        }

        const comments = await CommentModel.findByTicket(ticketId, req.user.role !== 'customer');

        res.json({
            success: true,
            data: comments
        });
    } catch (error) {
        next(error);
    }
};

exports.updateComment = async (req, res, next) => {
    try {
        const { commentId } = req.params;
        const { commentText } = req.body;

        if (!commentText) {
            throw new ValidationError('Comment text is required');
        }

        const comment = await CommentModel.findById(commentId);
        if (!comment) {
            throw new NotFoundError('Comment');
        }

        if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
            throw new ForbiddenError('Only the author can edit this comment');
        }

        const updatedComment = await CommentModel.update(commentId, {
            comment_text: sanitizeInput(commentText)
        });

        emitToTicket(comment.ticket_id, 'message:updated', {
            ticketId: comment.ticket_id,
            comment: updatedComment
        });

        res.json({
            success: true,
            message: 'Comment updated successfully',
            data: updatedComment
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteComment = async (req, res, next) => {
    try {
        const { commentId } = req.params;
        const comment = await CommentModel.findById(commentId);

        if (!comment) {
            throw new NotFoundError('Comment');
        }

        if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
            throw new ForbiddenError('Only the author or an admin can delete this comment');
        }

        await CommentModel.delete(commentId);

        emitToTicket(comment.ticket_id, 'message:deleted', {
            ticketId: comment.ticket_id,
            commentId: Number(commentId)
        });

        res.json({
            success: true,
            message: 'Comment deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

exports.uploadAttachment = async (req, res, next) => {
    try {
        const { ticketId } = req.params;

        if (!req.file) {
            throw new ValidationError('No file provided');
        }

        const ticket = await TicketModel.findById(ticketId);
        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to upload files to this ticket');
        }

        const attachment = await AttachmentModel.create({
            ticketId,
            userId: req.user.id,
            fileName: req.file.originalname,
            filePath: req.file.path,
            fileSize: req.file.size,
            fileType: path.extname(req.file.originalname).replace('.', ''),
            mimeType: req.file.mimetype,
            uploadedById: req.user.id
        });

        await logActivity({
            userId: req.user.id,
            action: 'attachment_uploaded',
            entityType: 'ticket',
            entityId: Number(ticketId),
            newValues: { fileName: req.file.originalname },
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        emitToTicket(ticketId, 'attachment:new', {
            ticketId: Number(ticketId),
            attachment
        });

        res.status(201).json({
            success: true,
            message: 'File uploaded successfully',
            data: attachment
        });
    } catch (error) {
        next(error);
    }
};

exports.getAttachments = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const ticket = await TicketModel.findById(ticketId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to view ticket attachments');
        }

        const attachments = await AttachmentModel.findByTicket(ticketId);

        res.json({
            success: true,
            data: attachments
        });
    } catch (error) {
        next(error);
    }
};

exports.downloadAttachment = async (req, res, next) => {
    try {
        const { ticketId, attachmentId } = req.params;
        const [ticket, attachment] = await Promise.all([
            TicketModel.findById(ticketId),
            AttachmentModel.findById(attachmentId)
        ]);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!attachment) {
            throw new NotFoundError('Attachment');
        }

        if (Number(attachment.ticket_id) !== Number(ticketId)) {
            throw new ForbiddenError('Attachment does not belong to this ticket');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to download this attachment');
        }

        res.download(attachment.file_path, attachment.file_name);
    } catch (error) {
        next(error);
    }
};

exports.deleteAttachment = async (req, res, next) => {
    try {
        const { ticketId, attachmentId } = req.params;
        const ticket = await TicketModel.findById(ticketId);
        const attachment = await AttachmentModel.findById(attachmentId);

        if (!ticket) {
            throw new NotFoundError('Ticket');
        }

        if (!attachment) {
            throw new NotFoundError('Attachment');
        }

        if (Number(attachment.ticket_id) !== Number(ticketId)) {
            throw new ForbiddenError('Attachment does not belong to this ticket');
        }

        if (Number(attachment.uploaded_by_id) !== Number(req.user.id) && req.user.role !== 'admin') {
            throw new ForbiddenError('Only the uploader or an admin can delete this attachment');
        }

        if (!canAccessTicket(req.user, ticket)) {
            throw new ForbiddenError('You do not have permission to delete this attachment');
        }

        if (fs.existsSync(attachment.file_path)) {
            fs.unlinkSync(attachment.file_path);
        }

        await AttachmentModel.delete(attachmentId);

        emitToTicket(ticketId, 'attachment:deleted', {
            ticketId: Number(ticketId),
            attachmentId: Number(attachmentId)
        });

        res.json({
            success: true,
            message: 'Attachment deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
