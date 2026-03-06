'use client';

import { useState } from 'react';
import { useTasks } from '@/hooks/useTasks';
import KanbanBoard from '@/components/KanbanBoard';
import TaskModal from '@/components/TaskModal';
import { Plus } from 'lucide-react';

export default function KanbanPage() {
    const { tasks, profiles, loading, createTask, updateTask } = useTasks();
    const [showModal, setShowModal] = useState(false);

    const handleCreateTask = async (taskData) => {
        await createTask(taskData);
    };

    const handleUpdateTask = async (taskId, updates) => {
        await updateTask(taskId, updates);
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
                <h1>Kanban Board</h1>
                <div className="page-header-actions">
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} />
                        New Task
                    </button>
                </div>
            </div>

            <KanbanBoard
                tasks={tasks}
                onUpdateTask={handleUpdateTask}
                onNewTask={() => setShowModal(true)}
            />

            <TaskModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleCreateTask}
                profiles={profiles}
            />
        </div>
    );
}
