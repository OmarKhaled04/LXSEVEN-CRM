'use client';

import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { STATUS_ORDER, STATUS_CONFIG } from '@/lib/utils';
import { Plus } from 'lucide-react';

export default function KanbanBoard({ tasks, onUpdateTask, onNewTask }) {
    const getColumnTasks = (status) =>
        tasks
            .filter((t) => t.status === status)
            .sort((a, b) => a.position - b.position);

    const handleDragEnd = (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        )
            return;

        const newStatus = destination.droppableId;

        onUpdateTask(draggableId, {
            status: newStatus,
            position: destination.index,
        });
    };

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <div className="kanban-container">
                {STATUS_ORDER.map((status) => {
                    const columnTasks = getColumnTasks(status);
                    const config = STATUS_CONFIG[status];

                    return (
                        <div key={status} className="kanban-column">
                            <div className="kanban-column-header">
                                <div className="kanban-column-title">
                                    <span
                                        style={{
                                            width: 10,
                                            height: 10,
                                            borderRadius: '50%',
                                            background: config.color,
                                            display: 'inline-block',
                                        }}
                                    />
                                    {config.label}
                                    <span className="kanban-column-count">{columnTasks.length}</span>
                                </div>
                                {status === 'todo' && (
                                    <button
                                        className="btn btn-ghost btn-icon"
                                        onClick={onNewTask}
                                        title="Add task"
                                    >
                                        <Plus size={16} />
                                    </button>
                                )}
                            </div>

                            <Droppable droppableId={status}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`kanban-column-body ${snapshot.isDraggingOver ? 'dragging-over' : ''
                                            }`}
                                    >
                                        {columnTasks.map((task, index) => (
                                            <Draggable
                                                key={task.id}
                                                draggableId={task.id}
                                                index={index}
                                            >
                                                {(provided, snapshot) => (
                                                    <TaskCard
                                                        task={task}
                                                        provided={provided}
                                                        isDragging={snapshot.isDragging}
                                                    />
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}

                                        {columnTasks.length === 0 && (
                                            <div style={{
                                                textAlign: 'center',
                                                padding: '20px',
                                                color: 'var(--text-tertiary)',
                                                fontSize: '13px',
                                            }}>
                                                No tasks
                                            </div>
                                        )}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    );
                })}
            </div>
        </DragDropContext>
    );
}
