const nodemailer = require('nodemailer');
require('dotenv').config();

const hasSmtpConfig = Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_FROM_EMAIL
);

const transporter = hasSmtpConfig
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER && process.env.SMTP_PASSWORD
            ? {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            }
            : undefined
    })
    : null;

const sendEmail = async (to, subject, htmlContent) => {
    if (!transporter) {
        console.warn(`Email skipped for ${to}: SMTP is not configured.`);
        return { skipped: true };
    }

    return transporter.sendMail({
        from: `${process.env.SMTP_FROM_NAME || 'Support Desk'} <${process.env.SMTP_FROM_EMAIL}>`,
        to,
        subject,
        html: htmlContent
    });
};

const sendTicketCreatedEmail = async (email, ticket) => sendEmail(
    email,
    `Ticket Created: ${ticket.ticket_number}`,
    `
        <h2>Your support ticket is open</h2>
        <p><strong>${ticket.ticket_number}</strong> has been created successfully.</p>
        <p>Title: ${ticket.title}</p>
        <p>Priority: ${ticket.priority}</p>
        <p>Status: ${ticket.status}</p>
    `
);

const sendStatusUpdateEmail = async (email, ticket, newStatus) => sendEmail(
    email,
    `Ticket Update: ${ticket.ticket_number}`,
    `
        <h2>Ticket status updated</h2>
        <p>Your ticket <strong>${ticket.ticket_number}</strong> is now <strong>${newStatus}</strong>.</p>
        <p>Title: ${ticket.title}</p>
    `
);

const sendPasswordResetEmail = async (email, resetLink) => sendEmail(
    email,
    'Password Reset Request',
    `
        <h2>Password reset request</h2>
        <p>You can reset your password with the link below:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>This link expires in 1 hour.</p>
    `
);

const sendTicketAssignedEmail = async (email, ticket, customerName) => sendEmail(
    email,
    `New Ticket Assignment: ${ticket.ticket_number}`,
    `
        <h2>A ticket has been assigned to you</h2>
        <p>Ticket: <strong>${ticket.ticket_number}</strong></p>
        <p>Customer: ${customerName}</p>
        <p>Title: ${ticket.title}</p>
        <p>Priority: ${ticket.priority}</p>
    `
);

module.exports = {
    sendEmail,
    sendTicketCreatedEmail,
    sendStatusUpdateEmail,
    sendPasswordResetEmail,
    sendTicketAssignedEmail,
    transporter
};
