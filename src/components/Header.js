'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Bell, Menu, Search } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { formatRelativeTime } from '@/lib/utils';
import Link from 'next/link';

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/dashboard/kanban': 'Kanban Board',
    '/dashboard/tasks': 'Tasks',
    '/dashboard/notifications': 'Notifications',
};

export default function Header({ onMenuClick, collapsed }) {
    const pathname = usePathname();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [showNotifications, setShowNotifications] = useState(false);
    const dropdownRef = useRef(null);

    const title = PAGE_TITLES[pathname] || 'Task Details';

    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <header className={`header ${collapsed ? 'collapsed' : ''}`}>
            <div className="header-left">
                <button className="sidebar-toggle" onClick={onMenuClick}>
                    <Menu size={20} />
                </button>
                <h1 className="header-title">{title}</h1>
            </div>

            <div className="header-right">
                <div style={{ position: 'relative' }} ref={dropdownRef}>
                    <button
                        className="header-icon-btn"
                        onClick={() => setShowNotifications(!showNotifications)}
                        aria-label="Notifications"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="notification-badge">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="notification-dropdown">
                            <div className="notification-dropdown-header">
                                <span className="notification-dropdown-title">Notifications</span>
                                {unreadCount > 0 && (
                                    <button
                                        className="btn btn-ghost btn-sm"
                                        onClick={markAllAsRead}
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            {notifications.length === 0 ? (
                                <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                                        No notifications yet
                                    </p>
                                </div>
                            ) : (
                                notifications.slice(0, 10).map((n) => (
                                    <Link
                                        key={n.id}
                                        href={n.reference_id ? `/dashboard/tasks/${n.reference_id}` : '/dashboard/notifications'}
                                        className={`notification-item ${!n.is_read ? 'unread' : ''}`}
                                        onClick={() => {
                                            markAsRead(n.id);
                                            setShowNotifications(false);
                                        }}
                                    >
                                        <div className="notification-item-icon">
                                            <Bell size={16} style={{ color: 'var(--brand-secondary)' }} />
                                        </div>
                                        <div className="notification-item-content">
                                            <div className="notification-item-title">{n.title}</div>
                                            <div className="notification-item-message">{n.message}</div>
                                            <div className="notification-item-time">
                                                {formatRelativeTime(n.created_at)}
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            )}
                            <div style={{ padding: '12px', borderTop: '1px solid var(--border-primary)' }}>
                                <Link
                                    href="/dashboard/notifications"
                                    className="btn btn-ghost btn-sm"
                                    style={{ width: '100%' }}
                                    onClick={() => setShowNotifications(false)}
                                >
                                    View All Notifications
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
