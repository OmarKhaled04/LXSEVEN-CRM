'use client';

import Link from 'next/link';
import { useState } from 'react';
import StatusBadge from './StatusBadge';
import { getInitials, getAvatarColor, formatDate, isOverdue } from '@/lib/utils';
import { ArrowUpDown } from 'lucide-react';

export default function TaskList({ tasks }) {
    const [sortField, setSortField] = useState('created_at');
    const [sortDir, setSortDir] = useState('desc');
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDir('asc');
        }
    };

    const filteredTasks = tasks
        .filter((t) => {
            if (filterStatus !== 'all' && t.status !== filterStatus) return false;
            if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        })
        .sort((a, b) => {
            let valA = a[sortField];
            let valB = b[sortField];
            if (!valA) return 1;
            if (!valB) return -1;
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
            if (valA < valB) return sortDir === 'asc' ? -1 : 1;
            if (valA > valB) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

    return (
        <div>
            <div className="filter-bar">
                <input
                    type="text"
                    className="input"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ maxWidth: '280px' }}
                />
                <select
                    className="input"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    style={{ maxWidth: '180px' }}
                >
                    <option value="all">All Statuses</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="dependency_hold">Dependency Hold</option>
                    <option value="done">Done</option>
                </select>
            </div>

            <div className="task-list">
                <div className="task-list-header">
                    <div
                        onClick={() => handleSort('title')}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                        Title <ArrowUpDown size={12} />
                    </div>
                    <div>Status</div>
                    <div>Assigned To</div>
                    <div
                        onClick={() => handleSort('due_date')}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                        Due Date <ArrowUpDown size={12} />
                    </div>
                    <div
                        onClick={() => handleSort('created_at')}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                        Created <ArrowUpDown size={12} />
                    </div>
                </div>

                {filteredTasks.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No tasks found
                    </div>
                ) : (
                    filteredTasks.map((task) => {
                        const assignee = task.assigned_profile;
                        return (
                            <Link
                                key={task.id}
                                href={`/dashboard/tasks/${task.id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="task-list-row">
                                    <div className="task-list-title">{task.title}</div>
                                    <div>
                                        <StatusBadge status={task.status} />
                                    </div>
                                    <div className="task-list-assignee">
                                        {assignee ? (
                                            <>
                                                <div
                                                    className="avatar avatar-sm"
                                                    style={{ backgroundColor: getAvatarColor(assignee.full_name) }}
                                                >
                                                    {getInitials(assignee.full_name)}
                                                </div>
                                                <span>{assignee.full_name}</span>
                                            </>
                                        ) : (
                                            <span style={{ color: 'var(--text-tertiary)' }}>Unassigned</span>
                                        )}
                                    </div>
                                    <div className={`task-list-due ${isOverdue(task.due_date) && task.status !== 'done' ? 'overdue' : ''}`}>
                                        {task.due_date ? formatDate(task.due_date) : '—'}
                                    </div>
                                    <div className="task-list-due">
                                        {formatDate(task.created_at)}
                                    </div>
                                </div>
                            </Link>
                        );
                    })
                )}
            </div>
        </div>
    );
}
