import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    FiCheckSquare, FiHome, FiCheckCircle, FiFolder, FiCalendar,
    FiSettings, FiLogOut, FiUsers, FiBarChart2, FiBell, FiFile
} from 'react-icons/fi';
import { useAuth } from '../../../context/AuthContext';
import projectService from '../../../services/projectService';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const handleLogout = () => {
        logout();
    };

    const getUserInitials = () => {
        if (user?.fullName) {
            return user.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
        }
        return 'U';
    };

    const [projects, setProjects] = useState([]);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await projectService.getProjects();
                if (response.success) {
                    setProjects(response.projects.slice(0, 5));
                }
            } catch (error) {
                console.error('Error fetching projects for sidebar', error);
            }
        };

        if (user) {
            fetchProjects();
        }
    }, [user]);

    const isActive = (path) => location.pathname === path;

    return (
        <>
            <aside className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-brand">
                        <div className="sidebar-brand-icon">
                            <FiCheckSquare size={20} />
                        </div>
                        <span className="sidebar-brand-name">TaskFlow</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section">
                        <Link to="/dashboard" className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}>
                            <FiHome />
                            Dashboard
                        </Link>
                        <Link to="/tasks" className={`sidebar-link ${isActive('/tasks') ? 'active' : ''}`}>
                            <FiCheckCircle />
                            My Tasks
                        </Link>
                        <Link to="/projects" className={`sidebar-link ${isActive('/projects') ? 'active' : ''}`}>
                            <FiFolder />
                            Projects
                        </Link>
                        <Link to="/team" className={`sidebar-link ${isActive('/team') ? 'active' : ''}`}>
                            <FiUsers />
                            Team
                        </Link>
                        <Link to="/calendar" className={`sidebar-link ${isActive('/calendar') ? 'active' : ''}`}>
                            <FiCalendar />
                            Calendar
                        </Link>
                        {user?.role !== 'user' && (
                            <Link to="/analytics" className={`sidebar-link ${isActive('/analytics') ? 'active' : ''}`}>
                                <FiBarChart2 />
                                Analytics
                            </Link>
                        )}
                        <Link to="/notifications" className={`sidebar-link ${isActive('/notifications') ? 'active' : ''}`}>
                            <FiBell />
                            Notifications
                        </Link>
                        <Link to="/files" className={`sidebar-link ${isActive('/files') ? 'active' : ''}`}>
                            <FiFile />
                            Files
                        </Link>
                    </div>

                    {projects.length > 0 && (
                        <div className="sidebar-section">
                            <span className="sidebar-section-title">Projects</span>
                            {projects.map(project => (
                                <Link key={project._id} to={`/projects`} className="sidebar-link">
                                    <span style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        background: project.color || 'var(--accent-purple)'
                                    }} />
                                    {project.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </nav>

                <div className="sidebar-footer">
                    <Link to="/settings" className={`sidebar-link ${isActive('/settings') ? 'active' : ''}`}>
                        <FiSettings />
                        Settings
                    </Link>
                    <button onClick={handleLogout} className="sidebar-link" style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}>
                        <FiLogOut />
                        Logout
                    </button>

                    <div className="sidebar-user">
                        <Link to="/profile" className="sidebar-user-avatar" style={{ textDecoration: 'none' }}>
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                getUserInitials()
                            )}
                        </Link>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {user?.fullName || 'User'}
                                {user?.role && (
                                    <span style={{
                                        fontSize: '10px',
                                        background: 'var(--bg-secondary)',
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        textTransform: 'uppercase',
                                        color: 'var(--accent-purple)',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        {user.role}
                                    </span>
                                )}
                            </div>
                            <div className="sidebar-user-email">{user?.email || 'user@example.com'}</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={onClose}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.5)',
                        zIndex: 99
                    }}
                />
            )}
        </>
    );
};

export default Sidebar;
