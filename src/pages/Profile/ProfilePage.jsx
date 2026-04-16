import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiShield, FiBriefcase, FiCamera } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import dashboardService from '../../services/dashboardService';
import toast from 'react-hot-toast';
import './Profile.css';

const ProfilePage = () => {
    const { user, updateUser } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({
        tasksDone: 0,
        projectsCount: 0
    });
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        role: user?.role || 'Member',
        team: 'Standard Workspace',
        bio: user?.bio || ''
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await dashboardService.getMyStats();
                if (response.success) {
                    setStats({
                        tasksDone: response.stats.myCompletedTasks,
                        projectsCount: response.stats.myProjectsCount
                    });
                }
            } catch (error) {
                console.error('Failed to fetch profile stats', error);
            }
        };

        if (user) {
            fetchStats();
            setFormData({
                fullName: user.fullName || '',
                email: user.email || '',
                role: user.role || 'Member',
                team: 'Standard Workspace',
                bio: user.bio || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await userService.updateProfile({
                fullName: formData.fullName,
                bio: formData.bio
            });
            if (response.success) {
                toast.success('Profile updated successfully!');
                updateUser(response.user);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('avatar', file);

            const response = await userService.updateProfile(formData);
            if (response.success) {
                toast.success('Avatar updated successfully');
                updateUser(response.user);
            }
        } catch (error) {
            toast.error('Failed to upload avatar');
        } finally {
            setLoading(false);
        }
    };

    const getUserInitials = () => {
        return (formData.fullName || 'User').split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="User Profile"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => setTaskModalOpen(true)}
                />

                <div className="profile-container">
                    {/* Left Sidebar Profile Card */}
                    <div className="profile-card-static">
                        <div className="profile-avatar-large">
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.fullName} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                                getUserInitials()
                            )}
                            <label className="avatar-edit-overlay" style={{
                                position: 'absolute',
                                bottom: -2,
                                right: -2,
                                background: 'var(--accent-purple)',
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: '3px solid var(--bg-secondary)',
                                color: 'white'
                            }}>
                                <FiCamera size={14} />
                                <input type="file" hidden onChange={handleAvatarUpload} accept="image/*" />
                            </label>
                        </div>
                        <div className="profile-info-header">
                            <h2>{formData.fullName}</h2>
                            <p style={{ textTransform: 'capitalize' }}>{formData.role}</p>
                        </div>
                        <div className="profile-stats-mini">
                            <div className="mini-stat">
                                <h4>{stats.tasksDone}</h4>
                                <span>Tasks Done</span>
                            </div>
                            <div className="mini-stat">
                                <h4>{stats.projectsCount}</h4>
                                <span>Projects</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Main Content */}
                    <div className="profile-main-content">
                        <div className="content-card">
                            <div className="content-card-header">
                                <h3>Account Settings</h3>
                            </div>
                            <form className="profile-form" onSubmit={handleUpdate}>
                                <div className="form-row">
                                    <Input
                                        label="Full Name"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        icon={<FiUser />}
                                    />
                                    <Input
                                        label="Email Address"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        icon={<FiMail />}
                                        disabled
                                    />
                                </div>
                                <div className="form-row">
                                    <Input
                                        label="Role"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        icon={<FiBriefcase />}
                                        disabled
                                    />
                                    <Input
                                        label="Team"
                                        name="team"
                                        value={formData.team}
                                        onChange={handleChange}
                                        icon={<FiShield />}
                                        disabled
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">Bio (Optional)</label>
                                    <textarea
                                        name="bio"
                                        className="form-input"
                                        style={{ minHeight: 120, background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)', color: 'var(--text-primary)', width: '100%', outline: 'none', resize: 'vertical' }}
                                        value={formData.bio}
                                        onChange={handleChange}
                                        placeholder="Tell us about yourself..."
                                    />
                                </div>
                                <div style={{ marginTop: 'var(--space-4)', display: 'flex', gap: 'var(--space-4)' }}>
                                    <Button variant="primary" type="submit" loading={loading}>Save Changes</Button>
                                    <Button variant="ghost" type="button" onClick={() => setFormData({
                                        fullName: user?.fullName || '',
                                        email: user?.email || '',
                                        role: user?.role || 'Member',
                                        team: 'Standard Workspace',
                                        bio: user?.bio || ''
                                    })}>Reset</Button>
                                </div>
                            </form>
                        </div>

                        <div className="content-card">
                            <div className="content-card-header">
                                <h3>Security</h3>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Two-factor authentication</h4>
                                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Add an additional layer of security to your account.</p>
                                </div>
                                <Button variant="ghost" onClick={() => toast('Feature coming soon')}>Enable 2FA</Button>
                            </div>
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

export default ProfilePage;
