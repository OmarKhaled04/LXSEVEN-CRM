'use client';

import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, LineChart, Line, Area, AreaChart,
} from 'recharts';
import { STATUS_CONFIG, STATUS_ORDER } from '@/lib/utils';

const CHART_COLORS = ['#6B7280', '#3B82F6', '#F59E0B', '#10B981'];

export default function DashboardCharts({ tasks, profiles }) {
    // Status distribution data
    const statusData = STATUS_ORDER.map((status, i) => ({
        name: STATUS_CONFIG[status].label,
        value: tasks.filter((t) => t.status === status).length,
        color: CHART_COLORS[i],
    }));

    // Workload per user
    const workloadData = profiles.map((p) => ({
        name: p.full_name || p.email?.split('@')[0] || 'Unknown',
        tasks: tasks.filter((t) => t.assigned_to === p.id && t.status !== 'done').length,
        completed: tasks.filter((t) => t.assigned_to === p.id && t.status === 'done').length,
    }));

    // Tasks created over last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        const dateStr = date.toISOString().split('T')[0];
        return {
            date: date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }),
            created: tasks.filter((t) => t.created_at?.startsWith(dateStr)).length,
            completed: tasks.filter(
                (t) => t.status === 'done' && t.updated_at?.startsWith(dateStr)
            ).length,
        };
    });

    const tooltipStyle = {
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-primary)',
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: '13px',
        color: 'var(--text-primary)',
    };

    return (
        <div className="charts-grid">
            {/* Status Distribution Pie */}
            <div className="chart-card">
                <h3 className="chart-card-title">Task Status Distribution</h3>
                <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={100}
                            paddingAngle={4}
                            dataKey="value"
                            stroke="none"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value) => (
                                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>
                            )}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Workload per User Bar */}
            <div className="chart-card">
                <h3 className="chart-card-title">Workload per Founder</h3>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={workloadData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                        <XAxis
                            dataKey="name"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            axisLine={{ stroke: 'var(--border-primary)' }}
                        />
                        <YAxis
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            axisLine={{ stroke: 'var(--border-primary)' }}
                            allowDecimals={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend
                            formatter={(value) => (
                                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>
                            )}
                        />
                        <Bar dataKey="tasks" name="Active" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="completed" name="Done" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Progress Area Chart */}
            <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
                <h3 className="chart-card-title">Activity — Last 7 Days</h3>
                <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={last7Days}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                        <XAxis
                            dataKey="date"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            axisLine={{ stroke: 'var(--border-primary)' }}
                        />
                        <YAxis
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            axisLine={{ stroke: 'var(--border-primary)' }}
                            allowDecimals={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend
                            formatter={(value) => (
                                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>
                            )}
                        />
                        <Area
                            type="monotone"
                            dataKey="created"
                            name="Created"
                            stroke="#3B82F6"
                            fill="rgba(59, 130, 246, 0.15)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="completed"
                            name="Completed"
                            stroke="#10B981"
                            fill="rgba(16, 185, 129, 0.15)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
