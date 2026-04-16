import { useState, useEffect } from 'react';
import {
    FiCheckCircle, FiClock, FiStar, FiCalendar, FiCheck
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import dashboardService from '../../services/dashboardService';
import taskService from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
    const { activeWorkspace } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    const [projectProgress, setProjectProgress] = useState([]);
    // Remove activities state - users don't see this

    useEffect(() => {
        const fetchData = async () => {
            if (!activeWorkspace?._id) return;
            setLoading(true);
            try {
                const workspaceId = activeWorkspace._id;

                // Use user-specific endpoints
                const [myStatsData, myTasksData] = await Promise.all([
                    dashboardService.getMyStats(workspaceId),
                    dashboardService.getMyTasks(workspaceId, null, 10)
                ]);

                if (myStatsData.success) {
                    const formattedStats = [
                        {
                            icon: <FiCheckCircle />,
                            value: myStatsData.stats.myTotalTasks.toString(),
                            label: 'My Total Tasks',
                            color: 'var(--info)'
                        },
                        {
                            icon: <FiCheckCircle />,
                            value: myStatsData.stats.myCompletedTasks.toString(),
                            label: 'Completed',
                            trend: `${Math.abs(myStatsData.stats.completionTrend || 0)}%`,
                            trendUp: (myStatsData.stats.completionTrend || 0) >= 0,
                            color: 'var(--success)'
                        },
                        {
                            icon: <FiClock />,
                            value: myStatsData.stats.myInProgressTasks.toString(),
                            label: 'In Progress',
                            color: 'var(--accent-purple)'
                        },
                        {
                            icon: <FiStar />,
                            value: myStatsData.stats.myOverdue.toString(),
                            label: 'Overdue',
                            color: 'var(--error)'
                        },
                    ];
                    setStats(formattedStats);
                }

                if (myTasksData.success) {
                    setTasks(myTasksData.tasks);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setTimeout(() => setLoading(false), 500);
            }
        };

        fetchData();
    }, [activeWorkspace?._id]);

    const toggleTask = async (taskId, currentStatus) => {
        try {
            const newStatus = currentStatus === 'done' ? 'todo' : 'done';
            await taskService.updateStatus(taskId, newStatus);

            setTasks(tasks.map(task =>
                task._id === taskId ? { ...task, status: newStatus } : task
            ));
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    // Calculate "Due Soon" tasks (not done and due within 3 days)
    const dueSoonTasks = tasks.filter(task => {
        if (task.status === 'done' || !task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        const diffTime = dueDate - new Date();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 3;
    });

    if (loading) {
        return (
            <div className="dashboard-content user-mode">
                <div className="welcome-section" style={{ marginBottom: 'var(--space-8)' }}>
                    <div className="skeleton" style={{ height: '32px', width: '200px', marginBottom: '8px' }} />
                    <div className="skeleton" style={{ height: '16px', width: '300px' }} />
                </div>
                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
                    {[1, 2, 3].map(i => (
                        <div key={i} className="stat-card" style={{ height: '100px', opacity: 0.5 }}>
                            <div className="skeleton" style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-lg)' }} />
                        </div>
                    ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-8)' }}>
                    <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)' }} />
                    <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)' }} />
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-content user-mode">
            {/* Greeting Section */}
            <div className="welcome-section" style={{ marginBottom: 'var(--space-8)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Welcome back! 👋</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your tasks today.</p>
                </div>
                <div style={{ textAlign: 'right', paddingBottom: '4px' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Date</div>
                    <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </div>
                </div>
            </div>

            {/* Personalized Stats Grid */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
                {stats.map((stat, index) => (
                    <div key={index} className="stat-card" style={{ padding: 'var(--space-5)', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                        <div className="stat-card-icon" style={{
                            width: 50,
                            height: 50,
                            borderRadius: '12px',
                            background: `${stat.color}15`,
                            color: stat.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px'
                        }}>
                            {stat.icon}
                        </div>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div className="stat-card-value" style={{ fontSize: '22px', fontWeight: 700, lineHeight: 1 }}>{stat.value}</div>
                                {stat.trend && (
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        color: stat.trendUp ? 'var(--success)' : 'var(--error)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '2px',
                                        background: stat.trendUp ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                        padding: '2px 6px',
                                        borderRadius: '4px'
                                    }}>
                                        {stat.trendUp ? '+' : '-'}{stat.trend}
                                    </span>
                                )}
                            </div>
                            <div className="stat-card-label" style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="user-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-8)' }}>
                {/* My Tasks Section - full width for user */}
                <div className="main-side">
                    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 'var(--space-8)' }}>
                        <div>
                            {dueSoonTasks.length > 0 && (
                                <div className="due-soon-section" style={{ marginBottom: 'var(--space-8)' }}>
                                    <div className="section-header" style={{ marginBottom: 'var(--space-4)' }}>
                                        <h2 className="section-title" style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <FiClock color="var(--error)" /> Due Soon
                                        </h2>
                                    </div>
                                    <div className="task-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                                        {dueSoonTasks.map(task => (
                                            <div key={task._id} className="task-item" style={{ background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px' }}>
                                                <div className="task-content">
                                                    <div className="task-title" style={{ fontWeight: 600 }}>{task.title}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--error)', marginTop: '2px' }}>
                                                        Due {new Date(task.dueDate).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="section-header" style={{ marginBottom: 'var(--space-4)' }}>
                                <h2 className="section-title" style={{ fontSize: '18px' }}>My Active Tasks</h2>
                            </div>

                            <div className="task-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                                {tasks.map(task => (
                                    <div key={task._id} className="task-item" style={{ background: 'var(--bg-card)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid var(--border-color)', padding: '16px' }}>
                                        <div
                                            className={`task-checkbox ${task.status === 'done' ? 'checked' : ''}`}
                                            onClick={() => toggleTask(task._id, task.status)}
                                            style={{
                                                width: 20,
                                                height: 20,
                                                borderRadius: '6px',
                                                border: '2px solid var(--border-color)',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                background: task.status === 'done' ? 'var(--accent-purple)' : 'transparent',
                                                borderColor: task.status === 'done' ? 'var(--accent-purple)' : 'var(--border-color)'
                                            }}
                                        >
                                            {task.status === 'done' && <FiCheck size={14} color="white" />}
                                        </div>
                                        <div className="task-content" style={{ flex: 1 }}>
                                            <div className={`task-title ${task.status === 'done' ? 'completed' : ''}`} style={{
                                                textDecoration: task.status === 'done' ? 'line-through' : 'none',
                                                color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
                                                fontWeight: 500
                                            }}>
                                                {task.title}
                                            </div>
                                            <div className="task-meta" style={{ display: 'flex', gap: '12px', marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                                                <span className={`task-priority priority-${task.priority}`} style={{
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    background: 'var(--bg-secondary)',
                                                    color: task.priority === 'high' || task.priority === 'urgent' ? 'var(--error)' : 'var(--text-muted)'
                                                }}>
                                                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                                </span>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <FiCalendar size={12} />
                                                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {tasks.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-card)', borderRadius: '16px', border: '1px dashed var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <FiCheckCircle size={40} color="var(--text-muted)" style={{ marginBottom: '16px', opacity: 0.5 }} />
                                        <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>All caught up! No active tasks.</p>
                                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Enjoy your free time or check back later.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* User Productivity Chart placeholder or simplified view */}
                        <div className="productivity-mini-view" style={{ background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border-color)', padding: '24px' }}>
                            <h3 style={{ fontSize: '16px', marginBottom: '16px', fontWeight: 600 }}>Your Daily Goal</h3>
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div style={{
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '50%',
                                    border: '8px solid var(--bg-secondary)',
                                    borderTopColor: 'var(--accent-purple)',
                                    margin: '0 auto 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '24px',
                                    fontWeight: 700
                                }}>
                                    {Math.round((tasks.filter(t => t.status === 'done').length / (tasks.length || 1)) * 100)}%
                                </div>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Task completion rate for this workspace</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
