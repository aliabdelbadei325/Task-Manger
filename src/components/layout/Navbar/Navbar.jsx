import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiSearch, FiBell, FiPlus, FiClock } from 'react-icons/fi';
import Button from '../../common/Button';
import { useAuth } from '../../../context/AuthContext';
import dashboardService from '../../../services/dashboardService';
import GlobalSearch from './GlobalSearch';
import notificationService from '../../../services/notificationService';
import './Navbar.css';

const Navbar = ({ title, onMenuClick, onAddTask, onSearch }) => {
    const { workspaces, activeWorkspace, setActiveWorkspace } = useAuth();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const [showWorkspaces, setShowWorkspaces] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);
    const workspaceRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const response = await notificationService.getNotifications();
            if (response.success) {
                setNotifications(response.notifications);
                setUnreadCount(response.notifications.filter(n => !n.read).length);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();

        // Refresh notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
            if (workspaceRef.current && !workspaceRef.current.contains(event.target)) {
                setShowWorkspaces(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchTerm(query);
        if (onSearch) onSearch(query);
    };

    const handleNotificationClick = (notif) => {
        setShowNotifications(false);
        if (notif.action?.toLowerCase().includes('task') || notif.targetType === 'Task') {
            navigate(`/tasks?taskId=${notif.targetId}`);
        } else if (notif.action?.toLowerCase().includes('project') || notif.targetType === 'Project') {
            navigate(`/projects?projectId=${notif.targetId}`);
        }
    };

    return (
        <header className="dashboard-header">
            <div className="header-left">
                <button
                    className="header-menu-btn"
                    onClick={onMenuClick}
                >
                    <FiMenu size={24} />
                </button>
                <div className="header-title-container" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <h1 className="header-title">{title}</h1>

                    {workspaces.length > 0 && (
                        <div className="workspace-switcher" style={{ position: 'relative' }} ref={workspaceRef}>
                            <button
                                className="workspace-btn"
                                onClick={() => setShowWorkspaces(!showWorkspaces)}
                                style={{
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)',
                                    padding: '4px 12px',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-purple)' }} />
                                {activeWorkspace?.name || 'Select Team'}
                                <span style={{ opacity: 0.5, fontSize: '10px' }}>▼</span>
                            </button>

                            {showWorkspaces && (
                                <div className="workspace-dropdown" style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: 0,
                                    marginTop: '8px',
                                    width: '200px',
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-lg)',
                                    boxShadow: 'var(--shadow-lg)',
                                    zIndex: 1000,
                                    padding: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px'
                                }}>
                                    {workspaces.map(ws => (
                                        <button
                                            key={ws._id}
                                            className={`ws-item ${activeWorkspace?._id === ws._id ? 'active' : ''}`}
                                            onClick={() => {
                                                setActiveWorkspace(ws);
                                                setShowWorkspaces(false);
                                                window.location.reload(); // Refresh to ensure all components refetch for new WS
                                            }}
                                            style={{
                                                padding: '8px 12px',
                                                border: 'none',
                                                borderRadius: '6px',
                                                background: activeWorkspace?._id === ws._id ? 'rgba(124, 58, 237, 0.1)' : 'transparent',
                                                color: activeWorkspace?._id === ws._id ? 'var(--accent-purple)' : 'white',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {ws.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="header-right">
                <GlobalSearch />

                <div style={{ position: 'relative' }} ref={dropdownRef}>
                    <button
                        className={`header-btn ${unreadCount > 0 ? 'has-notification' : ''}`}
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <FiBell size={18} />
                        {unreadCount > 0 && (
                            <span className="notification-badge" style={{
                                position: 'absolute',
                                top: -4,
                                right: -4,
                                background: 'var(--error)',
                                color: 'white',
                                fontSize: '10px',
                                padding: '2px 4px',
                                borderRadius: '50%',
                                minWidth: '16px',
                                textAlign: 'center',
                                border: '2px solid var(--bg-secondary)'
                            }}>
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="notification-dropdown" style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: '12px',
                            width: '320px',
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-lg)',
                            boxShadow: 'var(--shadow-lg)',
                            zIndex: 1000,
                            padding: 'var(--space-4)',
                            maxHeight: '400px',
                            overflowY: 'auto'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)', paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-color)' }}>
                                <h4 style={{ fontSize: '14px', fontWeight: 600 }}>Notifications</h4>
                                {unreadCount > 0 && (
                                    <span
                                        style={{ fontSize: '11px', color: 'var(--accent-purple)', cursor: 'pointer' }}
                                        onClick={async () => {
                                            await notificationService.markAllAsRead();
                                            fetchNotifications();
                                        }}
                                    >
                                        Mark all as read
                                    </span>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                                {notifications.map(notif => (
                                    <div
                                        key={notif._id}
                                        className={`notification-item ${!notif.read ? 'unread' : ''}`}
                                        onClick={async () => {
                                            if (!notif.read) {
                                                await notificationService.markAsRead(notif._id);
                                                fetchNotifications();
                                            }
                                            handleNotificationClick(notif);
                                        }}
                                        style={{
                                            display: 'flex',
                                            gap: 'var(--space-3)',
                                            padding: '8px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'background 0.2s',
                                            background: !notif.read ? 'rgba(124, 58, 237, 0.05)' : 'transparent'
                                        }}
                                    >
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: notif.read ? 'transparent' : 'var(--accent-purple)', marginTop: '6px', border: notif.read ? '1px solid var(--border-color)' : 'none' }} />
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '12px', lineHeight: 1.4, color: !notif.read ? 'white' : 'var(--text-muted)' }}>
                                                <strong>{notif.sender?.fullName || 'System'}</strong>: {notif.title}
                                            </p>
                                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{notif.message}</p>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                                                <FiClock size={10} /> {new Date(notif.createdAt).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {notifications.length === 0 && (
                                    <p style={{ textAlign: 'center', padding: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
                                        No new notifications
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {onAddTask && (
                    <Button
                        variant="primary"
                        size="sm"
                        icon={<FiPlus size={16} />}
                        onClick={onAddTask}
                    >
                        New Task
                    </Button>
                )}
            </div>
        </header>
    );
};

export default Navbar;

