'use client';

import { useState, useRef } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useAuth } from '@/context/AuthContext';
import { Upload, File, Trash2, Download, X } from 'lucide-react';
import { formatFileSize } from '@/lib/utils';

export default function FileUpload({ taskId, attachments = [], onRefresh }) {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);
    const supabase = getSupabaseBrowserClient();
    const { user } = useAuth();

    const handleUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);

        for (const file of files) {
            const filePath = `${taskId}/${Date.now()}-${file.name}`;

            const { data: storageData, error: storageError } = await supabase.storage
                .from('attachments')
                .upload(filePath, file);

            if (!storageError) {
                await supabase.from('attachments').insert({
                    task_id: taskId,
                    user_id: user?.id,
                    file_name: file.name,
                    file_size: file.size,
                    file_type: file.type,
                    storage_path: filePath,
                });

                // Log activity
                await supabase.from('activity_logs').insert({
                    task_id: taskId,
                    user_id: user?.id,
                    action: 'attachment_added',
                    details: { file_name: file.name },
                });
            }
        }

        setUploading(false);
        if (onRefresh) onRefresh();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleDelete = async (attachment) => {
        await supabase.storage.from('attachments').remove([attachment.storage_path]);
        await supabase.from('attachments').delete().eq('id', attachment.id);
        if (onRefresh) onRefresh();
    };

    const getDownloadUrl = (storagePath) => {
        const { data } = supabase.storage.from('attachments').getPublicUrl(storagePath);
        return data?.publicUrl;
    };

    return (
        <div>
            <div
                className="file-upload-zone"
                onClick={() => fileInputRef.current?.click()}
            >
                <Upload size={32} />
                <div className="file-upload-text">
                    {uploading ? 'Uploading...' : 'Click to upload files'}
                </div>
                <div className="file-upload-hint">Max 50MB per file</div>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleUpload}
                style={{ display: 'none' }}
            />

            {attachments.length > 0 && (
                <div className="file-list">
                    {attachments.map((att) => (
                        <div key={att.id} className="file-item">
                            <File size={20} style={{ color: 'var(--brand-secondary)', flexShrink: 0 }} />
                            <div className="file-item-info">
                                <div className="file-item-name">{att.file_name}</div>
                                <div className="file-item-meta">{formatFileSize(att.file_size)}</div>
                            </div>
                            <a
                                href={getDownloadUrl(att.storage_path)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-ghost btn-icon"
                                title="Download"
                            >
                                <Download size={16} />
                            </a>
                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={() => handleDelete(att)}
                                title="Delete"
                                style={{ color: '#EF4444' }}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
