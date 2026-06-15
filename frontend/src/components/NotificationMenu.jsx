import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import notificationService from '../services/notificationService';
import { connectSocket, getSocket } from '../services/socket';

const NotificationMenu = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const loadNotifications = async () => {
            try {
                const response = await notificationService.getNotifications(10);
                setNotifications(response.data);
                setUnreadCount(response.meta?.unreadCount || 0);
            } catch (error) {
                // Navigation stays usable without notifications.
            }
        };

        loadNotifications();
        const socket = connectSocket();

        if (socket) {
            socket.on('notification:new', (notification) => {
                setNotifications((current) => [notification, ...current].slice(0, 10));
                setUnreadCount((current) => current + 1);
            });
        }

        return () => {
            const activeSocket = getSocket();
            activeSocket?.off('notification:new');
        };
    }, []);

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications([]);
            setUnreadCount(0);
        } catch (error) {
            // Ignore display-only failure.
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setOpen((current) => !current)}
                className="relative rounded-2xl border border-slate-200 bg-white/80 p-3 text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
            >
                <Bell size={18} />
                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 z-30 mt-3 w-80 rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10">
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Notifications</p>
                            <p className="text-xs text-slate-500">Live ticket activity and updates</p>
                        </div>
                        <button
                            onClick={handleMarkAllAsRead}
                            className="text-xs font-semibold text-teal-700"
                        >
                            Mark all read
                        </button>
                    </div>

                    <div className="space-y-3">
                        {notifications.length === 0 && (
                            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                                No notifications yet.
                            </div>
                        )}

                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`rounded-2xl border p-3 ${
                                    notification.is_read
                                        ? 'border-slate-200 bg-white'
                                        : 'border-teal-200 bg-teal-50/60'
                                }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-slate-900">{notification.title}</p>
                                        <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                                        <p className="mt-2 text-xs text-slate-400">
                                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationMenu;
