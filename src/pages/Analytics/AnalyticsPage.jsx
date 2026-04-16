import { useState, useEffect } from 'react';
import { FiDownload, FiCalendar, FiArrowUpRight, FiTrendingUp } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Analytics.css';

const AnalyticsPage = () => {
    const { activeWorkspace } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('This Month');

    useEffect(() => {
        const fetchAnalytics = async () => {
            if (!activeWorkspace?._id) return;
            setLoading(true);
            try {
                const response = await dashboardService.getStats(activeWorkspace._id);
                if (response.success) {
                    setStats(response.stats);
                }
            } catch (error) {
                console.error('Error fetching analytics:', error);
                toast.error('Failed to load analytics');
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [timeRange, activeWorkspace?._id]);

    const handleExport = () => {
        if (!stats) {
            toast.error('No data available to export');
            return;
        }

        // Generate CSV content
        const csvContent = `TaskFlow Analytics Report
Workspace: ${activeWorkspace.name}
Generated: ${new Date().toLocaleDateString()}

=== Summary Stats ===
Completed Tasks,${stats.completedTasks || 0}
In Progress Tasks,${stats.inProgressTasks || 0}
Due Today,${stats.dueToday || 0}
Team Members,${stats.teamMembers || 0}

=== Weekly Productivity ===
Day,Tasks Completed
${(stats.productivityData || []).map(d => `${d.label},${d.value}`).join('\n')}

=== Priority Distribution ===
Priority,Count
${(stats.priorityDistribution || []).map(p => `${p.label},${p.value}`).join('\n')}
`;

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${activeWorkspace.name}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        toast.success('Report exported successfully!');
    };

    const maxProductivity = Math.max(...(stats?.productivityData || []).map(d => d.value), 1);
    const totalTasks = (stats?.priorityDistribution || []).reduce((sum, p) => sum + p.value, 0);

    if (loading && !stats) {
        return (
            <div className="dashboard">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <main className="dashboard-main">
                    <Navbar
                        title="Analytics & Reports"
                        onMenuClick={() => setSidebarOpen(true)}
                        onAddTask={() => setTaskModalOpen(true)}
                    />
                    <div className="analytics-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
                        <div className="skeleton" style={{ height: '200px', borderRadius: '20px', marginBottom: '16px' }} />
                        <div className="skeleton" style={{ height: '200px', borderRadius: '20px' }} />
                    </div>
                </main>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="dashboard">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <main className="dashboard-main">
                    <Navbar
                        title="Analytics & Reports"
                        onMenuClick={() => setSidebarOpen(true)}
                        onAddTask={() => setTaskModalOpen(true)}
                    />
                    <div className="analytics-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-muted)' }}>No analytics data available. Create some tasks to see your stats!</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Analytics & Reports"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => setTaskModalOpen(true)}
                />

                <div className="analytics-container">
                    <div className="section-header" style={{ marginBottom: 0 }}>
                        <div className="chart-title">
                            <h3>Performance Overview</h3>
                            <p>Track your team's productivity and project completion rates.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Button
                                variant="primary"
                                size="sm"
                                icon={<FiDownload />}
                                onClick={handleExport}
                            >
                                Export Report
                            </Button>
                        </div>
                    </div>

                    <div className="analytics-grid">
                        {/* Weekly Productivity Bar Chart */}
                        <div className="chart-card">
                            <div className="chart-header">
                                <div className="chart-title">
                                    <h3>Weekly Productivity</h3>
                                    <p>Tasks completed per day (Last 7 days)</p>
                                </div>
                                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--accent-purple)' }}>
                                    {(stats.productivityData || []).reduce((sum, d) => sum + d.value, 0)}
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '8px' }}>total</span>
                                </div>
                            </div>

                            <div className="chart-container" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '200px', padding: '20px 0' }}>
                                {(stats.productivityData || []).length > 0 ? (
                                    stats.productivityData.map((data, i) => (
                                        <div key={i} className="bar-chart-item" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', position: 'relative' }}>
                                            <div
                                                className="bar-fill"
                                                style={{
                                                    height: `${(data.value / maxProductivity) * 100}%`,
                                                    minHeight: data.value > 0 ? '4px' : '0',
                                                    width: '24px',
                                                    background: 'linear-gradient(180deg, var(--accent-purple) 0%, rgba(124, 58, 237, 0.6) 100%)',
                                                    borderRadius: '4px 4px 0 0',
                                                    transition: 'height 0.3s ease',
                                                    position: 'relative'
                                                }}
                                                title={`${data.value} tasks`}
                                            >
                                                {data.value > 0 && (
                                                    <span style={{
                                                        position: 'absolute',
                                                        top: '-20px',
                                                        left: '50%',
                                                        transform: 'translateX(-50%)',
                                                        fontSize: '11px',
                                                        fontWeight: 600,
                                                        color: 'var(--text-primary)'
                                                    }}>
                                                        {data.value}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="bar-label" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>{data.label}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ width: '100%', textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                                        No productivity data available
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Priority Distribution */}
                        <div className="chart-card">
                            <div className="chart-header">
                                <div className="chart-title">
                                    <h3>Priority Distribution</h3>
                                    <p>Tasks categorized by urgency</p>
                                </div>
                                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {totalTasks}
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '8px' }}>total</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '10px 0' }}>
                                {(stats.priorityDistribution || []).length > 0 ? (
                                    stats.priorityDistribution.map((item, i) => {
                                        const percentage = totalTasks > 0 ? ((item.value / totalTasks) * 100).toFixed(0) : 0;
                                        const colors = {
                                            'Urgent': 'var(--error)',
                                            'High': 'var(--warning)',
                                            'Medium': 'var(--accent-purple)',
                                            'Low': 'var(--info)'
                                        };

                                        return (
                                            <div key={i} className="priority-item">
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                                                    <span style={{ fontWeight: 500 }}>{item.label}</span>
                                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                                        {item.value} <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>({percentage}%)</span>
                                                    </span>
                                                </div>
                                                <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '10px', overflow: 'hidden' }}>
                                                    <div style={{
                                                        width: `${percentage}%`,
                                                        height: '100%',
                                                        background: colors[item.label] || 'var(--accent-purple)',
                                                        borderRadius: '10px',
                                                        transition: 'width 0.5s ease'
                                                    }} />
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0' }}>
                                        No priority data available
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Additional Stats Section */}
                    <div className="stats-grid">
                        <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, transparent 100%)' }}>
                            <div className="stat-card-label">Completed Tasks</div>
                            <div className="stat-card-value" style={{ marginTop: '8px', color: 'var(--success)' }}>{stats.completedTasks || 0}</div>
                            <div style={{ color: (stats.completionTrend || 0) >= 0 ? 'var(--success)' : 'var(--error)', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {(stats.completionTrend || 0) >= 0 ? <FiTrendingUp size={12} /> : <FiTrendingUp size={12} style={{ transform: 'rotate(180deg)' }} />}
                                {Math.abs(stats.completionTrend || 0)}% {(stats.completionTrend || 0) >= 0 ? 'improvement' : 'decrease'}
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, transparent 100%)' }}>
                            <div className="stat-card-label">In Progress</div>
                            <div className="stat-card-value" style={{ marginTop: '8px', color: 'var(--accent-purple)' }}>{stats.inProgressTasks || 0}</div>
                            <div style={{ color: (stats.inProgressTrend || 0) >= 0 ? 'var(--accent-purple)' : 'var(--error)', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <FiArrowUpRight size={12} />
                                {stats.inProgressTrend || 0}% vs last week
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, transparent 100%)' }}>
                            <div className="stat-card-label">Due Today</div>
                            <div className="stat-card-value" style={{ marginTop: '8px', color: 'var(--error)' }}>{stats.dueToday || 0}</div>
                            <div style={{ color: 'var(--error)', fontSize: '12px', marginTop: '4px' }}>Immediate attention</div>
                        </div>
                        <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%)' }}>
                            <div className="stat-card-label">Team Members</div>
                            <div className="stat-card-value" style={{ marginTop: '8px', color: 'var(--info)' }}>{stats.teamMembers || 0}</div>
                            <div style={{ color: 'var(--info)', fontSize: '12px', marginTop: '4px' }}>Collaborators</div>
                        </div>
                    </div>
                </div>
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={() => { }}
            />
        </div>
    );
};

export default AnalyticsPage;
