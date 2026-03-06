'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useAuth } from '@/context/AuthContext';
import StatusBadge from '@/components/StatusBadge';
import CommentSection from '@/components/CommentSection';
import FileUpload from '@/components/FileUpload';
import ActivityLog from '@/components/ActivityLog';
import TaskModal from '@/components/TaskModal';
import {
    getInitials, getAvatarColor, formatDate, formatDateTime, isOverdue,
    STATUS_CONFIG,
} from '@/lib/utils';
import { ArrowLeft, Edit3, Trash2, Calendar, User, Clock } from 'lucide-react';

export default function TaskDetailPage({ params }) {
    const resolvedParams = use(params);
    const taskId = resolvedParams.id;
    const [task, setTask] = useState(null);
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [activeTab, setActiveTab] = useState('comments');
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const supabase = getSupabaseBrowserClient();
    const { user } = useAuth();
    const { profiles } = useTasks();
    const router = useRouter();

    const fetchTask = async () => {
        const { data, error } = await supabase
            .from('tasks')
            .select(`
        *,
        assigned_profile:profiles!tasks_assigned_to_fkey(id, full_name, email, avatar_url),
        created_profile:profiles!tasks_created_by_fkey(id, full_name, email, avatar_url)
      `)
            .eq('id', taskId)
            .single();

        if (!error && data) {
            setTask(data);
        }
        setLoading(false);
    };

    const fetchAttachments = async () => {
        const { data } = await supabase
            .from('attachments')
            .select('*')
            .eq('task_id', taskId)
            .order('created_at', { ascending: false });

        if (data) setAttachments(data);
    };

    useEffect(() => {
        fetchTask();
        fetchAttachments();
    }, [taskId]);

    const handleUpdateTask = async (taskData) => {
        const { error } = await supabase
            .from('tasks')
            .update(taskData)
            .eq('id', taskId);

        if (!error) {
            // Log activity
            await supabase.from('activity_logs').insert({
                task_id: taskId,
                user_id: user?.id,
                action: 'updated',
                details: taskData,
            });
            fetchTask();
        }
    };

    const handleDeleteClick = () => {
        if (!confirmDelete) {
            setConfirmDelete(true);
            // Auto-cancel after 3 seconds
            setTimeout(() => setConfirmDelete(false), 3000);
            return;
        }
        performDelete();
    };

    const performDelete = async () => {
        setDeleting(true);
        try {
            const { error } = await supabase.from('tasks').delete().eq('id', taskId);
            if (error) {
                console.error('Delete task error:', error);
                alert('Failed to delete task: ' + error.message);
                setDeleting(false);
                setConfirmDelete(false);
                return;
            }
            router.push('/dashboard/tasks');
        } catch (err) {
            console.error('Unexpected delete error:', err);
            alert('Failed to delete task. Please try again.');
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-page">
                <div className="spinner" />
            </div>
        );
    }

    if (!task) {
        return (
            <div className="empty-state">
                <h3>Task not found</h3>
                <p>This task may have been deleted.</p>
                <button className="btn btn-primary" onClick={() => router.push('/dashboard/tasks')}>
                    Back to Tasks
                </button>
            </div>
        );
    }

    const assignee = task.assigned_profile;
    const creator = task.created_profile;

    return (
        <div>
            {/* Top Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                <button className="btn btn-ghost" onClick={() => router.back()}>
                    <ArrowLeft size={18} /> Back
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowEditModal(true)}>
                        <Edit3 size={14} /> Edit
                    </button>
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={handleDeleteClick}
                        disabled={deleting}
                        style={confirmDelete ? { animation: 'pulse 0.5s' } : {}}
                    >
                        <Trash2 size={14} />
                        {deleting ? 'Deleting...' : confirmDelete ? 'Confirm?' : 'Delete'}
                    </button>
                </div>
            </div>

            <div className="task-detail-layout">
                {/* Main Content */}
                <div className="task-detail-main">
                    <div className="task-detail-section">
                        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{task.title}</h1>
                        <StatusBadge status={task.status} />
                        {task.description && (
                            <p style={{ marginTop: '16px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                                {task.description}
                            </p>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="tabs">
                        <button
                            className={`tab ${activeTab === 'comments' ? 'active' : ''}`}
                            onClick={() => setActiveTab('comments')}
                        >
                            Comments
                        </button>
                        <button
                            className={`tab ${activeTab === 'attachments' ? 'active' : ''}`}
                            onClick={() => setActiveTab('attachments')}
                        >
                            Attachments ({attachments.length})
                        </button>
                        <button
                            className={`tab ${activeTab === 'activity' ? 'active' : ''}`}
                            onClick={() => setActiveTab('activity')}
                        >
                            Activity
                        </button>
                    </div>

                    {activeTab === 'comments' && (
                        <div className="task-detail-section">
                            <CommentSection taskId={taskId} />
                        </div>
                    )}

                    {activeTab === 'attachments' && (
                        <div className="task-detail-section">
                            <FileUpload taskId={taskId} attachments={attachments} onRefresh={fetchAttachments} />
                        </div>
                    )}

                    {activeTab === 'activity' && (
                        <div className="task-detail-section">
                            <ActivityLog taskId={taskId} />
                        </div>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="task-detail-sidebar">
                    <div className="task-detail-section">
                        <div className="task-detail-section-title">Details</div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Status</span>
                            <div className="task-detail-field-value">
                                <StatusBadge status={task.status} />
                            </div>
                        </div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Assigned To</span>
                            <div className="task-detail-field-value">
                                {assignee ? (
                                    <>
                                        <div
                                            className="avatar avatar-sm"
                                            style={{ backgroundColor: getAvatarColor(assignee.full_name) }}
                                        >
                                            {getInitials(assignee.full_name)}
                                        </div>
                                        {assignee.full_name}
                                    </>
                                ) : (
                                    <span style={{ color: 'var(--text-tertiary)' }}>Unassigned</span>
                                )}
                            </div>
                        </div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Due Date</span>
                            <div className={`task-detail-field-value ${isOverdue(task.due_date) && task.status !== 'done' ? 'overdue' : ''}`}
                                style={isOverdue(task.due_date) && task.status !== 'done' ? { color: '#EF4444' } : {}}
                            >
                                <Calendar size={14} />
                                {task.due_date ? formatDate(task.due_date) : 'No due date'}
                            </div>
                        </div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Created By</span>
                            <div className="task-detail-field-value">
                                {creator ? (
                                    <>
                                        <div
                                            className="avatar avatar-sm"
                                            style={{ backgroundColor: getAvatarColor(creator.full_name) }}
                                        >
                                            {getInitials(creator.full_name)}
                                        </div>
                                        {creator.full_name}
                                    </>
                                ) : (
                                    <span style={{ color: 'var(--text-tertiary)' }}>Unknown</span>
                                )}
                            </div>
                        </div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Created</span>
                            <div className="task-detail-field-value">
                                <Clock size={14} />
                                {formatDateTime(task.created_at)}
                            </div>
                        </div>

                        <div className="task-detail-field">
                            <span className="task-detail-field-label">Last Updated</span>
                            <div className="task-detail-field-value">
                                <Clock size={14} />
                                {formatDateTime(task.updated_at)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <TaskModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSubmit={handleUpdateTask}
                task={task}
                profiles={profiles}
            />
        </div>
    );
}
