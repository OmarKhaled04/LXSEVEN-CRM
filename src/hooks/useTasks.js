'use client';

import { useState, useEffect, useCallback } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useAuth } from '@/context/AuthContext';

export function useTasks() {
    const [tasks, setTasks] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const supabase = getSupabaseBrowserClient();
    const { user } = useAuth();

    const fetchProfiles = async () => {
        const { data } = await supabase.from('profiles').select('id, full_name, email');
        if (data) setProfiles(data);
    };

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('tasks')
                .select(`
            *,
            assigned_profile:profiles!tasks_assigned_to_fkey(id, full_name, email, avatar_url),
            created_profile:profiles!tasks_created_by_fkey(id, full_name, email, avatar_url)
          `)
                .order('position', { ascending: true })
                .order('created_at', { ascending: false });

            if (!error && data) {
                setTasks(data);
            } else if (error) {
                console.error("Fetch tasks error:", error.message);
            }
            await fetchProfiles();
        } catch (err) {
            console.error("Unexpected error in fetchTasks:", err);
        } finally {
            setLoading(false);
        }
    }, [supabase]);

    useEffect(() => {
        if (user) {
            fetchTasks();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // Realtime subscription
    useEffect(() => {
        const channel = supabase
            .channel('tasks-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
                fetchTasks();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, fetchTasks]);

    const createTask = async (taskData) => {
        const { data, error } = await supabase
            .from('tasks')
            .insert({
                ...taskData,
                created_by: user?.id,
            })
            .select()
            .single();

        if (!error && data) {
            // Log activity
            await supabase.from('activity_logs').insert({
                task_id: data.id,
                user_id: user?.id,
                action: 'created',
                details: { title: data.title },
            });

            // Create notification for assigned user
            if (taskData.assigned_to && taskData.assigned_to !== user?.id) {
                await supabase.from('notifications').insert({
                    user_id: taskData.assigned_to,
                    title: 'New Task Assigned',
                    message: `You have been assigned to "${data.title}"`,
                    type: 'task_assigned',
                    reference_id: data.id,
                });
            }
        }

        return { data, error };
    };

    const updateTask = async (taskId, updates) => {
        const oldTask = tasks.find((t) => t.id === taskId);

        const { data, error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', taskId)
            .select()
            .single();

        if (!error && data) {
            // Log activity for status changes
            if (updates.status && oldTask && oldTask.status !== updates.status) {
                await supabase.from('activity_logs').insert({
                    task_id: taskId,
                    user_id: user?.id,
                    action: 'status_changed',
                    details: {
                        from: oldTask.status,
                        to: updates.status,
                    },
                });

                // Notify assigned user about status change
                if (data.assigned_to && data.assigned_to !== user?.id) {
                    await supabase.from('notifications').insert({
                        user_id: data.assigned_to,
                        title: 'Task Status Updated',
                        message: `"${data.title}" status changed to ${updates.status.replace('_', ' ')}`,
                        type: 'status_change',
                        reference_id: taskId,
                    });
                }
            }

            // Log other updates
            if (updates.title || updates.description || updates.due_date) {
                await supabase.from('activity_logs').insert({
                    task_id: taskId,
                    user_id: user?.id,
                    action: 'updated',
                    details: Object.keys(updates).reduce((acc, key) => {
                        if (key !== 'position') acc[key] = updates[key];
                        return acc;
                    }, {}),
                });
            }
        }

        return { data, error };
    };

    const deleteTask = async (taskId) => {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', taskId);

        return { error };
    };

    const getTasksByStatus = useCallback(
        (status) => tasks.filter((t) => t.status === status),
        [tasks]
    );

    return {
        tasks,
        profiles,
        loading,
        createTask,
        updateTask,
        deleteTask,
        getTasksByStatus,
        refetch: fetchTasks,
    };
}
