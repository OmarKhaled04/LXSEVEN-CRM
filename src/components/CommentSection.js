'use client';

import { useState } from 'react';
import { useComments } from '@/hooks/useComments';
import { useAuth } from '@/context/AuthContext';
import { getInitials, getAvatarColor, formatRelativeTime } from '@/lib/utils';
import { Send, Reply, Trash2 } from 'lucide-react';

export default function CommentSection({ taskId }) {
    const { comments, loading, addComment, deleteComment } = useComments(taskId);
    const { user } = useAuth();
    const [newComment, setNewComment] = useState('');
    const [replyTo, setReplyTo] = useState(null);
    const [replyContent, setReplyContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        setSubmitting(true);
        await addComment(newComment.trim());
        setNewComment('');
        setSubmitting(false);
    };

    const handleReply = async (parentId) => {
        if (!replyContent.trim()) return;
        setSubmitting(true);
        await addComment(replyContent.trim(), parentId);
        setReplyContent('');
        setReplyTo(null);
        setSubmitting(false);
    };

    const renderComment = (comment, isReply = false) => {
        const author = comment.user;
        return (
            <div key={comment.id} className="comment-item">
                <div
                    className="avatar avatar-sm"
                    style={{ backgroundColor: getAvatarColor(author?.full_name) }}
                >
                    {getInitials(author?.full_name)}
                </div>
                <div className="comment-body">
                    <div className="comment-header">
                        <span className="comment-author">{author?.full_name || 'User'}</span>
                        <span className="comment-time">{formatRelativeTime(comment.created_at)}</span>
                    </div>
                    <div className="comment-content">{comment.content}</div>
                    <div className="comment-actions">
                        {!isReply && (
                            <button
                                className="comment-action-btn"
                                onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                            >
                                <Reply size={12} style={{ marginRight: 4 }} /> Reply
                            </button>
                        )}
                        {comment.user_id === user?.id && (
                            <button
                                className="comment-action-btn"
                                onClick={() => deleteComment(comment.id)}
                                style={{ color: '#EF4444' }}
                            >
                                <Trash2 size={12} style={{ marginRight: 4 }} /> Delete
                            </button>
                        )}
                    </div>

                    {replyTo === comment.id && (
                        <div className="comment-input-row" style={{ marginTop: '8px' }}>
                            <input
                                type="text"
                                className="input"
                                placeholder="Write a reply..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleReply(comment.id)}
                                autoFocus
                            />
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleReply(comment.id)}
                                disabled={submitting || !replyContent.trim()}
                            >
                                <Send size={14} />
                            </button>
                        </div>
                    )}

                    {comment.replies && comment.replies.length > 0 && (
                        <div className="comment-replies">
                            {comment.replies.map((reply) => renderComment(reply, true))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="comment-section">
            <form className="comment-input-row" onSubmit={handleAddComment}>
                <input
                    type="text"
                    className="input"
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                />
                <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={submitting || !newComment.trim()}
                >
                    <Send size={14} />
                </button>
            </form>

            {loading ? (
                <div className="loading-page" style={{ minHeight: '100px' }}>
                    <div className="spinner" />
                </div>
            ) : comments.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '14px', padding: '20px' }}>
                    No comments yet. Be the first to comment!
                </p>
            ) : (
                comments.map((comment) => renderComment(comment))
            )}
        </div>
    );
}
