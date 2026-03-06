import { format, formatDistanceToNow, isAfter, isBefore, parseISO } from 'date-fns';

export const STATUS_CONFIG = {
    todo: {
        label: 'To Do',
        color: '#6B7280',
        bgColor: 'rgba(107, 114, 128, 0.15)',
    },
    in_progress: {
        label: 'In Progress',
        color: '#3B82F6',
        bgColor: 'rgba(59, 130, 246, 0.15)',
    },
    dependency_hold: {
        label: 'Dependency Hold',
        color: '#F59E0B',
        bgColor: 'rgba(245, 158, 11, 0.15)',
    },
    done: {
        label: 'Done',
        color: '#10B981',
        bgColor: 'rgba(16, 185, 129, 0.15)',
    },
};

export const STATUS_ORDER = ['todo', 'in_progress', 'dependency_hold', 'done'];

export function formatDate(dateString) {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'MMM d, yyyy');
    } catch {
        return '';
    }
}

export function formatDateTime(dateString) {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'MMM d, yyyy h:mm a');
    } catch {
        return '';
    }
}

export function formatRelativeTime(dateString) {
    if (!dateString) return '';
    try {
        return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
    } catch {
        return '';
    }
}

export function isOverdue(dueDate) {
    if (!dueDate) return false;
    try {
        return isBefore(parseISO(dueDate), new Date());
    } catch {
        return false;
    }
}

export function getInitials(name) {
    if (!name) return '?';
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

export function getAvatarColor(name) {
    if (!name) return '#6B7280';
    const colors = [
        '#EF4444', '#F59E0B', '#10B981', '#3B82F6',
        '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

export function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
