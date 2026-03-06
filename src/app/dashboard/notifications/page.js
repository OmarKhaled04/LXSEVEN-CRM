'use client';

import { useNotifications } from '@/hooks/useNotifications';
import { formatRelativeTime } from '@/lib/utils';
import { Bell, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
    const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();

    if (loading) {
        return (
            <div className="loading-page">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1>Notifications</h1>
                {unreadCount > 0 && (
                    <div className="page-header-actions">
                        <button className="btn btn-secondary" onClick={markAllAsRead}>
                            <CheckCheck size={18} />
                            Mark All as Read
                        </button>
                    </div>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="empty-state">
                    <Bell size={48} />
                    <h3>All caught up!</h3>
                    <p>You have no notifications at this time.</p>
                </div>
            ) : (
                <div className="notifications-page-list">
                    {notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`notification-item ${!n.is_read ? 'unread' : ''}`}
                        >
                            <div className="notification-item-icon">
                                <Bell size={18} style={{ color: 'var(--brand-secondary)' }} />
                            </div>

                            <div className="notification-item-content">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div className="notification-item-title" style={{ fontSize: '15px' }}>{n.title}</div>
                                    <div className="notification-item-time" style={{ marginTop: 0 }}>
                                        {formatRelativeTime(n.created_at)}
                                    </div>
                                </div>
                                <div className="notification-item-message" style={{ fontSize: '14px', marginTop: '4px' }}>
                                    {n.message}
                                </div>

                                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                                    {n.reference_id && (
                                        <Link
                                            href={`/dashboard/tasks/${n.reference_id}`}
                                            className="btn btn-primary btn-sm"
                                            onClick={() => !n.is_read && markAsRead(n.id)}
                                        >
                                            View Task
                                        </Link>
                                    )}
                                    {!n.is_read && (
                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => markAsRead(n.id)}
                                        >
                                            <Check size={14} style={{ marginRight: '4px' }} /> Mark as read
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
