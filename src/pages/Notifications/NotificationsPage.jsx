import { useState, useEffect } from 'react';
import { FiCheckCircle, FiUserPlus, FiAlertCircle, FiSettings, FiCheck, FiBell } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import notificationService from '../../services/notificationService';
import toast from 'react-hot-toast';
import './Notifications.css';

const NotificationsPage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const getIcon = (type) => {
        switch (type) {
            case 'task': return FiCheckCircle;
            case 'team': return FiUserPlus;
            case 'system': return FiAlertCircle;
            case 'success': return FiCheckCircle;
            default: return FiBell;
        }
    };

    const fetchNotifications = async () => {
        try {
            const response = await notificationService.getNotifications();
            if (response.success) {
                setNotifications(response.notifications);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const markAllAsRead = async () => {
        const unreadIds = notifications.filter(n => !n.read).map(n => n._id);
        if (unreadIds.length === 0) return toast.success('All notifications are already read');

        try {
            await Promise.all(unreadIds.map(id => notificationService.markAsRead(id)));
            setNotifications(notifications.map(n => ({ ...n, read: true })));
            toast.success('All notifications marked as read');
        } catch (error) {
            toast.error('Failed to mark all as read');
        }
    };

    if (loading) {
        return <div className="loading" style={{ color: 'white', padding: '20px' }}>Loading Notifications...</div>;
    }

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Notifications"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => setTaskModalOpen(true)}
                />

                <div className="notifications-container">
                    <div className="section-header">
                        <h2 className="section-title">Recent Activity</h2>
                        <div className="section-actions">
                            <Button
                                variant="ghost"
                                size="sm"
                                icon={<FiCheck />}
                                onClick={markAllAsRead}
                            >
                                Mark all as read
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                icon={<FiSettings />}
                                onClick={() => toast('Settings coming soon!')}
                            >
                                Settings
                            </Button>
                        </div>
                    </div>

                    <div className="notification-list">
                        {notifications.map(notif => {
                            const Icon = getIcon(notif.type);
                            return (
                                <div
                                    key={notif._id}
                                    className={`notification-item-page ${!notif.read ? 'unread' : ''}`}
                                    onClick={() => !notif.read && markAsRead(notif._id)}
                                >
                                    <div className={`notification-icon-wrapper icon-type-${notif.type}`}>
                                        <Icon size={20} />
                                    </div>
                                    <div className="notification-content-wrapper">
                                        <div className="notification-title-row">
                                            <h4>{notif.title}</h4>
                                            <span className="notification-time-label">
                                                {new Date(notif.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="notification-message-text">{notif.message}</p>
                                    </div>
                                    {!notif.read && <div className="notification-unread-dot" />}
                                </div>
                            );
                        })}
                        {notifications.length === 0 && (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No new notifications.</p>
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div style={{ textAlign: 'center', marginTop: 'var(--space-8)' }}>
                            <Button variant="ghost">Load older notifications</Button>
                        </div>
                    )}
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

export default NotificationsPage;
