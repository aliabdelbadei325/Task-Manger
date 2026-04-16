import { useState, useEffect } from 'react';
import {
    FiCheckCircle, FiTrendingUp, FiClock, FiUsers, FiTarget, FiCheck, FiCalendar, FiActivity, FiBell
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import dashboardService from '../../services/dashboardService';
import taskService from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import TaskDetailModal from '../../features/tasks/TaskDetailModal';
import SendNotificationModal from '../../features/notifications/SendNotificationModal';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
    const { activeWorkspace, user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [projectProgress, setProjectProgress] = useState([]);
    const [activities, setActivities] = useState([]);

    // Modal State
    const [selectedTask, setSelectedTask] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

    const fetchData = async () => {
        if (!activeWorkspace?._id) return;
        setLoading(true);
        try {
            const workspaceId = activeWorkspace._id;
            const [statsData, recentTasksData, activityData, progressData] = await Promise.all([
                dashboardService.getStats(workspaceId),
                dashboardService.getRecentTasks(workspaceId),
                dashboardService.getActivities(workspaceId),
                dashboardService.getProjectProgress(workspaceId)
            ]);

            if (statsData.success) {
                const formattedStats = [
                    {
                        icon: <FiCheckCircle />,
                        value: statsData.stats.completedTasks.toString(),
                        label: 'Completed Tasks',
                        trend: `${Math.abs(statsData.stats.completionTrend || 0)}%`,
                        trendUp: (statsData.stats.completionTrend || 0) >= 0,
                        color: 'var(--success)'
                    },
                    {
                        icon: <FiClock />,
                        value: statsData.stats.inProgressTasks.toString(),
                        label: 'In Progress',
                        trend: `${Math.abs(statsData.stats.inProgressTrend || 0)}%`,
                        trendUp: (statsData.stats.inProgressTrend || 0) >= 0,
                        color: 'var(--accent-purple)'
                    },
                    {
                        icon: <FiTarget />,
                        value: statsData.stats.dueToday.toString(),
                        label: 'Due Today',
                        trend: 'Today',
                        trendUp: true,
                        color: 'var(--error)'
                    },
                    {
                        icon: <FiUsers />,
                        value: statsData.stats.teamMembers.toString(),
                        label: 'Total Members',
                        trend: 'Active',
                        trendUp: true,
                        color: 'var(--text-primary)'
                    },
                ];
                setStats(formattedStats);
            }

            if (recentTasksData.success) {
                setTasks(recentTasksData.tasks);
            }

            if (activityData.success) {
                setActivities(activityData.activities);
            }

            if (progressData?.success) {
                setProjectProgress(progressData.projects);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setTimeout(() => setLoading(false), 500);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeWorkspace?._id]);

    const handleTaskClick = (task) => {
        setSelectedTask(task);
        setIsDetailModalOpen(true);
    };

    const toggleTask = async (e, taskId, currentStatus) => {
        e.stopPropagation();
        try {
            const newStatus = currentStatus === 'done' ? 'todo' : 'done';
            await taskService.updateStatus(taskId, newStatus);
            setTasks(tasks.map(task =>
                task._id === taskId ? { ...task, status: newStatus } : task
            ));
            toast.success(`Task ${newStatus === 'done' ? 'completed' : 'updated'}`);
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    if (loading) {
        return (
            <div className="dashboard-content manager-mode">
                <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '20px' }} />
                    ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-8)' }}>
                    <div className="skeleton" style={{ height: '500px', borderRadius: '24px' }} />
                    <div className="skeleton" style={{ height: '500px', borderRadius: '24px' }} />
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-content manager-mode">
            {/* Welcome Section */}
            <div className="welcome-card" style={{
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(124, 58, 237, 0.05) 100%)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                marginBottom: 'var(--space-6)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>
                            Welcome back, {user?.fullName || 'Manager'} 👋
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                            Here's what's happening with <strong>{activeWorkspace?.name || 'your workspace'}</strong> today.
                        </p>
                    </div>
                    <div style={{ textAlign: 'left', borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
                        <div style={{ fontSize: '11px', color: 'var(--accent-purple)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>Today's Date</div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                    </div>
                </div>
                <Button
                    icon={<FiBell />}
                    onClick={() => setIsNotificationModalOpen(true)}
                    style={{
                        background: 'var(--accent-purple)',
                        color: 'white',
                        padding: '12px 20px',
                        fontSize: '14px',
                        fontWeight: 600,
                        whiteSpace: 'nowrap'
                    }}
                >
                    Send Notification
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
                {stats.map((stat, index) => (
                    <div key={index} className="stat-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
                        <div className="stat-card-header" style={{ marginBottom: '16px' }}>
                            <div className="stat-card-icon" style={{ background: `${stat.color}15`, color: stat.color }}>
                                {stat.icon}
                            </div>
                            <span className={`stat-card-trend ${stat.trendUp ? 'up' : 'down'}`}>
                                <FiTrendingUp size={12} style={{ transform: stat.trendUp ? 'none' : 'rotate(180deg)' }} />
                                {stat.trend}
                            </span>
                        </div>
                        <div className="stat-card-value" style={{ fontSize: '28px', marginBottom: '4px' }}>{stat.value}</div>
                        <div className="stat-card-label" style={{ fontWeight: 500, opacity: 0.7 }}>{stat.label}</div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: 'var(--space-8)' }}>
                <div className="main-side">
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
                        <h2 className="section-title" style={{ fontSize: '18px', fontWeight: 600 }}>Recent Project Tasks</h2>
                        <Button variant="ghost" size="sm">View All</Button>
                    </div>

                    <div className="task-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {tasks.map(task => (
                            <div
                                key={task._id}
                                className="task-item"
                                style={{
                                    background: 'var(--bg-card)',
                                    padding: '16px',
                                    borderRadius: '16px',
                                    border: '1px solid var(--border-color)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onClick={() => handleTaskClick(task)}
                            >
                                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    <div
                                        className={`task-checkbox ${task.status === 'done' ? 'checked' : ''}`}
                                        onClick={(e) => toggleTask(e, task._id, task.status)}
                                    >
                                        {task.status === 'done' && <FiCheck size={14} color="white" />}
                                    </div>
                                    <div className="task-content" style={{ flex: 1 }}>
                                        <div className={`task-title ${task.status === 'done' ? 'completed' : ''}`} style={{ fontWeight: 500 }}>
                                            {task.title}
                                        </div>
                                        <div className="task-meta" style={{ marginTop: '4px' }}>
                                            <span className={`task-priority ${task.priority}`}>
                                                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                            </span>
                                            <span className="task-due">
                                                <FiCalendar size={12} />
                                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                            </span>
                                            <span style={{ color: 'var(--accent-purple)' }}>{task.project?.name || 'General'}</span>
                                            {task.assignee && (
                                                <span className="assignee-tag" style={{ background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '10px', fontSize: '11px' }}>
                                                    {task.assignee.fullName}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {tasks.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-card)', borderRadius: '16px', border: '1px dashed var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <FiTarget size={40} color="var(--text-muted)" style={{ marginBottom: '16px', opacity: 0.5 }} />
                                <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>No recent project tasks.</p>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Create a project and start assigning tasks to your team.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="sidebar-side" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
                    <div>
                        <div className="section-header" style={{ marginBottom: 'var(--space-4)' }}>
                            <h2 className="section-title" style={{ fontSize: '18px' }}>Project Health</h2>
                        </div>
                        <div className="progress-list" style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '20px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {projectProgress.map(project => (
                                <div key={project._id} className="project-progress-item">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                        <span style={{ fontWeight: 600 }}>{project.name}</span>
                                        <span style={{ color: 'var(--text-muted)' }}>{project.progress}%</span>
                                    </div>
                                    <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '10px', overflow: 'hidden' }}>
                                        <div style={{
                                            width: `${project.progress}%`,
                                            height: '100%',
                                            background: project.color || 'var(--accent-purple)',
                                            borderRadius: '10px'
                                        }} />
                                    </div>
                                </div>
                            ))}
                            {projectProgress.length === 0 && <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>No projects tracking.</p>}
                        </div>
                    </div>

                    <div>
                        <div className="section-header" style={{ marginBottom: 'var(--space-4)' }}>
                            <h2 className="section-title" style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiActivity /> Team Pulse
                            </h2>
                        </div>
                        <div className="activity-feed" style={{ background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border-color)', padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {activities.slice(0, 6).map(activity => (
                                    <div key={activity._id} className="activity-item" style={{ display: 'flex', gap: '16px' }}>
                                        <div style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '10px',
                                            background: 'var(--bg-secondary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            color: 'var(--accent-purple)'
                                        }}>
                                            {activity.user?.fullName?.[0] || '?'}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                                                <strong>{activity.user?.fullName || 'Member'}</strong> {activity.action} <span style={{ color: 'var(--text-primary)' }}>{activity.targetName}</span>
                                            </p>
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(activity.createdAt).toLocaleTimeString()}</span>
                                        </div>
                                    </div>
                                ))}
                                {activities.length === 0 && <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>No recent activities.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Task Detail Modal */}
            <TaskDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                task={selectedTask}
                onTaskUpdated={fetchData}
            />

            {/* Send Notification Modal */}
            <SendNotificationModal
                isOpen={isNotificationModalOpen}
                onClose={() => setIsNotificationModalOpen(false)}
                onNotificationSent={fetchData}
            />
        </div>
    );
};

export default ManagerDashboard;
