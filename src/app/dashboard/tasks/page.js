'use client';

import { useState } from 'react';
import { useTasks } from '@/hooks/useTasks';
import TaskList from '@/components/TaskList';
import TaskModal from '@/components/TaskModal';
import { Plus, Columns3, List } from 'lucide-react';
import Link from 'next/link';

export default function TasksPage() {
    const { tasks, profiles, loading, createTask } = useTasks();
    const [showModal, setShowModal] = useState(false);

    const handleCreateTask = async (taskData) => {
        await createTask(taskData);
    };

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
                <h1>Tasks</h1>
                <div className="page-header-actions">
                    <div className="view-toggle">
                        <Link href="/dashboard/tasks" className="view-toggle-btn active">
                            <List size={16} />
                            List
                        </Link>
                        <Link href="/dashboard/kanban" className="view-toggle-btn">
                            <Columns3 size={16} />
                            Kanban
                        </Link>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} />
                        New Task
                    </button>
                </div>
            </div>

            <TaskList tasks={tasks} />

            <TaskModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleCreateTask}
                profiles={profiles}
            />
        </div>
    );
}
