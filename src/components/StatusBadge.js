'use client';

import { STATUS_CONFIG } from '@/lib/utils';

export default function StatusBadge({ status }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.todo;

    return (
        <span
            className="status-badge"
            style={{
                color: config.color,
                backgroundColor: config.bgColor,
            }}
        >
            {config.label}
        </span>
    );
}
