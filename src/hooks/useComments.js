'use client';

import { useState, useEffect, useCallback } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useAuth } from '@/context/AuthContext';

export function useComments(taskId) {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const supabase = getSupabaseBrowserClient();
    const { user } = useAuth();

    const fetchComments = useCallback(async () => {
        if (!taskId) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('comments')
            .select(`
        *,
        user:profiles!comments_user_id_fkey(id, full_name, email, avatar_url)
      `)
            .eq('task_id', taskId)
            .order('created_at', { ascending: true });

        if (!error && data) {
            // Build threaded structure
            const rootComments = data.filter((c) => !c.parent_id);
            const replies = data.filter((c) => c.parent_id);

            const threaded = rootComments.map((comment) => ({
                ...comment,
                replies: replies.filter((r) => r.parent_id === comment.id),
            }));

            setComments(threaded);
        }
        setLoading(false);
    }, [taskId, supabase]);

    useEffect(() => {
        fetchComments();
    }, [fetchComments]);

    // Realtime
    useEffect(() => {
        if (!taskId) return;
        const channel = supabase
            .channel(`comments-${taskId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'comments',
                filter: `task_id=eq.${taskId}`,
            }, () => {
                fetchComments();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, taskId, fetchComments]);

    const addComment = async (content, parentId = null) => {
        const { data, error } = await supabase
            .from('comments')
            .insert({
                task_id: taskId,
                user_id: user?.id,
                parent_id: parentId,
                content,
            })
            .select()
            .single();

        if (!error) {
            // Log activity
            await supabase.from('activity_logs').insert({
                task_id: taskId,
                user_id: user?.id,
                action: 'commented',
                details: { content: content.substring(0, 100) },
            });
        }

        return { data, error };
    };

    const deleteComment = async (commentId) => {
        const { error } = await supabase
            .from('comments')
            .delete()
            .eq('id', commentId);

        return { error };
    };

    return {
        comments,
        loading,
        addComment,
        deleteComment,
        refetch: fetchComments,
    };
}
