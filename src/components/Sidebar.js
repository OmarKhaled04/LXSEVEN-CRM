'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { getInitials, getAvatarColor } from '@/lib/utils';
import {
    LayoutDashboard,
    Columns3,
    List,
    Bell,
    LogOut,
    Sun,
    Moon,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Kanban Board', href: '/dashboard/kanban', icon: Columns3 },
    { label: 'Task List', href: '/dashboard/tasks', icon: List },
    { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
];

export default function Sidebar({ isOpen, onClose }) {
    const pathname = usePathname();
    const { profile, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [collapsed, setCollapsed] = useState(false);

    const handleSignOut = async () => {
        await signOut();
        window.location.href = '/login';
    };

    return (
        <>
            {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
            <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-logo">Lx</div>
                    {!collapsed && <span className="sidebar-brand-name">LxSeven</span>}
                </div>

                <nav className="sidebar-nav">
                    <span className="sidebar-nav-label">{!collapsed ? 'Main' : ''}</span>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`sidebar-link ${isActive ? 'active' : ''}`}
                                onClick={onClose}
                                title={collapsed ? item.label : undefined}
                            >
                                <Icon size={20} />
                                {!collapsed && <span>{item.label}</span>}
                            </Link>
                        );
                    })}

                    <span className="sidebar-nav-label" style={{ marginTop: 'auto' }}>
                        {!collapsed ? 'Settings' : ''}
                    </span>
                    <button className="sidebar-link" onClick={toggleTheme} title="Toggle theme">
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
                    </button>
                    <button className="sidebar-link" onClick={handleSignOut} title="Sign out">
                        <LogOut size={20} />
                        {!collapsed && <span>Sign Out</span>}
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div
                            className="sidebar-avatar"
                            style={{ backgroundColor: getAvatarColor(profile?.full_name) }}
                        >
                            {getInitials(profile?.full_name)}
                        </div>
                        {!collapsed && (
                            <div className="sidebar-user-info">
                                <div className="sidebar-user-name">{profile?.full_name || 'User'}</div>
                                <div className="sidebar-user-email">{profile?.email}</div>
                            </div>
                        )}
                    </div>
                </div>

                <button
                    className="btn btn-ghost btn-icon"
                    style={{
                        position: 'absolute',
                        top: '20px',
                        right: '-16px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-primary)',
                        zIndex: 10,
                    }}
                    onClick={() => setCollapsed(!collapsed)}
                >
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </aside>
        </>
    );
}
