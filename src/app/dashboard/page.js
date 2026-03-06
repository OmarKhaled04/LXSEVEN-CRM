'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import DashboardCharts from '@/components/DashboardCharts';
import { ClipboardList, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { STATUS_CONFIG } from '@/lib/utils';

export default function DashboardPage() {
    const { tasks, profiles, loading } = useTasks();
    const supabase = getSupabaseBrowserClient();

    const stats = [
        {
            label: 'Total Tasks',
            value: tasks.length,
            icon: ClipboardList,
            color: '#3B82F6',
            bgColor: 'rgba(59, 130, 246, 0.15)',
        },
        {
            label: 'In Progress',
            value: tasks.filter((t) => t.status === 'in_progress').length,
            icon: Clock,
            color: '#F59E0B',
            bgColor: 'rgba(245, 158, 11, 0.15)',
        },
        {
            label: 'On Hold',
            value: tasks.filter((t) => t.status === 'dependency_hold').length,
            icon: AlertTriangle,
            color: '#EF4444',
            bgColor: 'rgba(239, 68, 68, 0.15)',
        },
        {
            label: 'Completed',
            value: tasks.filter((t) => t.status === 'done').length,
            icon: CheckCircle,
            color: '#10B981',
            bgColor: 'rgba(16, 185, 129, 0.15)',
        },
    ];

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
                <h1>Dashboard</h1>
            </div>

            <div className="stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="stat-card">
                            <div className="stat-card-header">
                                <div>
                                    <div className="stat-card-value">{stat.value}</div>
                                    <div className="stat-card-label">{stat.label}</div>
                                </div>
                                <div
                                    className="stat-card-icon"
                                    style={{ backgroundColor: stat.bgColor }}
                                >
                                    <Icon size={20} style={{ color: stat.color }} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <DashboardCharts tasks={tasks} profiles={profiles} />
        </div>
    );
}
