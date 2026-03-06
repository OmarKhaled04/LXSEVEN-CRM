'use client';

import { useState, useEffect } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { formatRelativeTime } from '@/lib/utils';
import {
    Plus,
    ArrowRight,
    MessageSquare,
    Paperclip,
    Edit3,
    Trash2,
    User,
    Clock,
} from 'lucide-react';

const ACTION_ICONS = {
    created: Plus,
    status_changed: ArrowRight,
    commented: MessageSquare,
    attachment_added: Paperclip,
    updated: Edit3,
    deleted: Trash2,
    assigned: User,
};

const ACTION_LABELS = {
    created: 'created this task',
    status_changed: 'changed the status',
    commented: 'added a comment',
    attachment_added: 'added an attachment',
    updated: 'updated the task',
    deleted: 'deleted the task',
    assigned: 'assigned the task',
};

export default function ActivityLog({ taskId }) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const supabase = getSupabaseBrowserClient();

    useEffect(() => {
        const fetchLogs = async () => {
            const { data, error } = await supabase
                .from('activity_logs')
                .select(`
          *,
          user:profiles!activity_logs_user_id_fkey(id, full_name, email)
        `)
                .eq('task_id', taskId)
                .order('created_at', { ascending: false })
                .limit(50);

            if (!error && data) {
                setLogs(data);
            }
            setLoading(false);
        };

        if (taskId) fetchLogs();
    }, [taskId, supabase]);

    if (loading) {
        return (
            <div className="loading-page" style={{ minHeight: '100px' }}>
                <div className="spinner" />
            </div>
        );
    }

    if (logs.length === 0) {
        return (
            <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '14px', padding: '20px' }}>
                No activity yet
            </p>
        );
    }

    return (
        <div className="activity-timeline">
            {logs.map((log) => {
                const Icon = ACTION_ICONS[log.action] || Clock;
                const label = ACTION_LABELS[log.action] || log.action;

                return (
                    <div key={log.id} className="activity-item">
                        <div className="activity-dot">
                            <Icon size={14} />
                        </div>
                        <div className="activity-content">
                            <div className="activity-text">
                                <strong>{log.user?.full_name || 'Someone'}</strong> {label}
                                {log.action === 'status_changed' && log.details && (
                                    <span>
                                        {' '}from <strong>{log.details.from?.replace('_', ' ')}</strong> to{' '}
                                        <strong>{log.details.to?.replace('_', ' ')}</strong>
                                    </span>
                                )}
                                {log.action === 'attachment_added' && log.details?.file_name && (
                                    <span>: {log.details.file_name}</span>
                                )}
                            </div>
                            <div className="activity-time">{formatRelativeTime(log.created_at)}</div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
