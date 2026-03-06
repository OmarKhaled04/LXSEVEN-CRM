'use client';

import Link from 'next/link';
import { Calendar, MessageSquare, Paperclip } from 'lucide-react';
import { getInitials, getAvatarColor, formatDate, isOverdue } from '@/lib/utils';

export default function TaskCard({ task, provided, isDragging }) {
    const assignee = task.assigned_profile;

    return (
        <div
            ref={provided?.innerRef}
            {...(provided?.draggableProps || {})}
            {...(provided?.dragHandleProps || {})}
            className={`task-card ${isDragging ? 'dragging' : ''}`}
        >
            <Link
                href={`/dashboard/tasks/${task.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
            >
                <div className="task-card-title">{task.title}</div>

                {task.description && (
                    <p style={{
                        fontSize: '12px',
                        color: 'var(--text-tertiary)',
                        lineHeight: '1.4',
                        marginBottom: '4px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                    }}>
                        {task.description}
                    </p>
                )}

                <div className="task-card-meta">
                    <div className="task-card-tags">
                        {task.due_date && (
                            <span className={`task-card-due ${isOverdue(task.due_date) && task.status !== 'done' ? 'overdue' : ''}`}>
                                <Calendar size={14} />
                                {formatDate(task.due_date)}
                            </span>
                        )}
                    </div>

                    {assignee && (
                        <div
                            className="avatar avatar-sm"
                            style={{ backgroundColor: getAvatarColor(assignee.full_name) }}
                            title={assignee.full_name}
                        >
                            {getInitials(assignee.full_name)}
                        </div>
                    )}
                </div>
            </Link>
        </div>
    );
}
