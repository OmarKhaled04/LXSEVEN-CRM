'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { STATUS_ORDER, STATUS_CONFIG } from '@/lib/utils';

export default function TaskModal({ isOpen, onClose, onSubmit, task = null, profiles = [] }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('todo');
    const [assignedTo, setAssignedTo] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [loading, setLoading] = useState(false);
    const supabase = getSupabaseBrowserClient();

    useEffect(() => {
        if (task) {
            setTitle(task.title || '');
            setDescription(task.description || '');
            setStatus(task.status || 'todo');
            setAssignedTo(task.assigned_to || '');
            setDueDate(task.due_date ? task.due_date.split('T')[0] : '');
        } else {
            setTitle('');
            setDescription('');
            setStatus('todo');
            setAssignedTo('');
            setDueDate('');
        }
    }, [task, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        setLoading(true);

        const taskData = {
            title: title.trim(),
            description: description.trim(),
            status,
            assigned_to: assignedTo || null,
            due_date: dueDate ? new Date(dueDate).toISOString() : null,
        };

        await onSubmit(taskData);
        setLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">{task ? 'Edit Task' : 'New Task'}</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="input-group">
                            <label className="input-label" htmlFor="task-title">Title *</label>
                            <input
                                id="task-title"
                                type="text"
                                className="input"
                                placeholder="What needs to be done?"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="task-description">Description</label>
                            <textarea
                                id="task-description"
                                className="input"
                                placeholder="Add more details..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div className="input-group">
                                <label className="input-label" htmlFor="task-status">Status</label>
                                <select
                                    id="task-status"
                                    className="input"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    {STATUS_ORDER.map((s) => (
                                        <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="input-group">
                                <label className="input-label" htmlFor="task-assignee">Assign To</label>
                                <select
                                    id="task-assignee"
                                    className="input"
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                >
                                    <option value="">Unassigned</option>
                                    {profiles.map((p) => (
                                        <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="task-due">Due Date</label>
                            <input
                                id="task-due"
                                type="date"
                                className="input"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading || !title.trim()}>
                            {loading ? (
                                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                            ) : task ? 'Update Task' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
