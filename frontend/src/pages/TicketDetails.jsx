import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import ticketService from '../services/ticketService';
import commentService from '../services/commentService';
import { connectSocket, getSocket } from '../services/socket';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

const API_ORIGIN = (() => {
    try {
        return new URL(process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1').origin;
    } catch (error) {
        return window.location.origin;
    }
})();

const getAttachmentUrl = (attachment) => {
    if (!attachment?.file_url) {
        return null;
    }

    if (attachment.file_url.startsWith('http://') || attachment.file_url.startsWith('https://')) {
        return attachment.file_url;
    }

    return `${API_ORIGIN}${attachment.file_url}`;
};

const TicketDetails = () => {
    const { ticketId } = useParams();
    const { user } = useAuth();
    const [ticket, setTicket] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [typing, setTyping] = useState([]);
    const [attachment, setAttachment] = useState(null);
    const [loading, setLoading] = useState(true);

    const canManage = useMemo(() => user?.role === 'agent' || user?.role === 'admin', [user]);

    const loadTicket = async () => {
        setLoading(true);
        try {
            const ticketResponse = await ticketService.getTicket(ticketId);
            setTicket(ticketResponse.data);
        } catch (error) {
            toast.error('Unable to load ticket details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTicket();
    }, [ticketId]);

    useEffect(() => {
        const socket = connectSocket();
        if (!socket) {
            return undefined;
        }

        socket.emit('ticket:join', Number(ticketId));

        socket.on('message:new', ({ comment }) => {
            setTicket((current) => current ? ({
                ...current,
                comments: [...(current.comments || []), comment]
            }) : current);
        });

        socket.on('ticket:updated', ({ ticket: updatedTicket }) => {
            setTicket((current) => current ? ({
                ...current,
                ...updatedTicket
            }) : current);
        });

        socket.on('attachment:new', ({ attachment: newAttachment }) => {
            setTicket((current) => current ? ({
                ...current,
                attachments: [newAttachment, ...(current.attachments || [])]
            }) : current);
        });

        socket.on('typing:update', (payload) => {
            if (payload.userId === user?.id) {
                return;
            }

            setTyping((current) => {
                if (payload.isTyping) {
                    return [...current.filter((entry) => entry.userId !== payload.userId), payload];
                }
                return current.filter((entry) => entry.userId !== payload.userId);
            });
        });

        return () => {
            socket.emit('ticket:leave', Number(ticketId));
            const activeSocket = getSocket();
            activeSocket?.off('message:new');
            activeSocket?.off('ticket:updated');
            activeSocket?.off('attachment:new');
            activeSocket?.off('typing:update');
        };
    }, [ticketId, user?.id]);

    const handleCommentSubmit = async (event) => {
        event.preventDefault();
        if (!commentText.trim()) {
            return;
        }

        try {
            await commentService.addComment(ticketId, { commentText });
            setCommentText('');
            getSocket()?.emit('typing:stop', { ticketId: Number(ticketId) });
        } catch (error) {
            toast.error('Unable to send reply');
        }
    };

    const handleStatusChange = async (status) => {
        try {
            const response = await ticketService.updateTicket(ticketId, { status });
            setTicket((current) => ({ ...current, ...response.data }));
            toast.success('Ticket updated');
        } catch (error) {
            toast.error('Unable to update status');
        }
    };

    const handleAccept = async () => {
        try {
            const response = await ticketService.acceptTicket(ticketId);
            setTicket((current) => ({ ...current, ...response.data }));
            toast.success('Ticket accepted');
        } catch (error) {
            toast.error('Unable to accept ticket');
        }
    };

    const handleClose = async () => {
        try {
            const response = await ticketService.closeTicket(ticketId, 'Closed from support workspace');
            setTicket((current) => ({ ...current, ...response.data }));
            toast.success('Ticket closed');
        } catch (error) {
            toast.error('Unable to close ticket');
        }
    };

    const handleUpload = async () => {
        if (!attachment) {
            return;
        }

        try {
            await commentService.uploadAttachment(ticketId, attachment);
            setAttachment(null);
            toast.success('Attachment uploaded');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to upload file');
        }
    };

    if (loading || !ticket) {
        return <Loader label="Loading ticket workspace..." />;
    }

    return (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
                <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{ticket.ticket_number}</p>
                            <h1 className="mt-2 text-3xl font-semibold text-slate-900">{ticket.title}</h1>
                            <p className="mt-3 text-sm leading-6 text-slate-600">{ticket.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <StatusBadge status={ticket.status} />
                            <PriorityBadge priority={ticket.priority} />
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Customer</p>
                            <p className="mt-2 text-sm font-semibold text-slate-900">{ticket.customer_name}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Assigned Agent</p>
                            <p className="mt-2 text-sm font-semibold text-slate-900">{ticket.assigned_agent_name || 'Awaiting automatic routing'}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Department</p>
                            <p className="mt-2 text-sm font-semibold text-slate-900">{ticket.department || 'Unassigned'}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Category</p>
                            <p className="mt-2 text-sm font-semibold text-slate-900">{ticket.category}</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">Conversation</h2>
                            <p className="text-sm text-slate-500">Real-time ticket replies between customer and support.</p>
                        </div>
                        {typing.length > 0 && (
                            <p className="text-xs font-medium text-teal-700">Someone is typing...</p>
                        )}
                    </div>

                    <div className="space-y-4">
                        {ticket.comments?.map((comment) => (
                            <div key={comment.id} className="rounded-3xl border border-slate-200 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {comment.first_name} {comment.last_name}
                                        </p>
                                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{comment.role}</p>
                                    </div>
                                    <p className="text-xs text-slate-400">
                                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-600">{comment.comment_text}</p>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleCommentSubmit} className="mt-6 space-y-4">
                        <textarea
                            className="input min-h-[130px]"
                            placeholder="Write a reply"
                            value={commentText}
                            onChange={(event) => {
                                setCommentText(event.target.value);
                                getSocket()?.emit('typing:start', { ticketId: Number(ticketId) });
                            }}
                        />
                        <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
                            Send reply
                        </button>
                    </form>
                </div>
            </div>

            <div className="space-y-6">
                {canManage && (
                    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-slate-900">Support Actions</h2>
                        <div className="mt-4 space-y-4">
                            <select className="input" value={ticket.status} onChange={(event) => handleStatusChange(event.target.value)}>
                                <option value="open">Open</option>
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <button type="button" onClick={handleAccept} className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-700">
                                    Accept ticket
                                </button>
                                <button type="button" onClick={handleClose} className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                                    Close ticket
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold text-slate-900">Attachments</h2>
                    <div className="mt-4 space-y-3">
                        <input type="file" onChange={(event) => setAttachment(event.target.files?.[0] || null)} />
                        <button type="button" onClick={handleUpload} className="rounded-2xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white">
                            Upload file
                        </button>
                        <div className="space-y-3">
                            {ticket.attachments?.map((item) => {
                                const attachmentUrl = getAttachmentUrl(item);

                                return (
                                    <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                                        {item.is_image && attachmentUrl ? (
                                            <a href={attachmentUrl} target="_blank" rel="noreferrer" className="block">
                                                <img
                                                    src={attachmentUrl}
                                                    alt={item.file_name}
                                                    className="h-48 w-full rounded-2xl border border-slate-200 object-cover"
                                                />
                                            </a>
                                        ) : (
                                            <div className="rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                                                Preview not available for this file type
                                            </div>
                                        )}

                                        <div className="mt-3 flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900">{item.file_name}</p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Uploaded by {item.first_name} {item.last_name}
                                                </p>
                                            </div>
                                            {attachmentUrl && (
                                                <a
                                                    href={attachmentUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-2xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                                >
                                                    View
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {!ticket.attachments?.length && (
                                <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
                                    No attachments uploaded yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold text-slate-900">Activity History</h2>
                    <div className="mt-4 space-y-3">
                        {ticket.activity?.map((entry) => (
                            <div key={entry.id} className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-sm font-semibold text-slate-900">{entry.action.replaceAll('_', ' ')}</p>
                                <p className="mt-1 text-xs text-slate-400">
                                    {formatDistanceToNow(new Date(entry.created_at), { addSuffix: true })}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketDetails;
