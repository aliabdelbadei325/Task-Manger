import { useState } from 'react';
import { FiBell, FiShield, FiGlobe, FiMoon, FiTrash2, FiKey, FiUser, FiMail, FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal/Modal';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import toast from 'react-hot-toast';
import './Settings.css';

const SettingsPage = () => {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [profileForm, setProfileForm] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        bio: user?.bio || ''
    });

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('fullName', profileForm.fullName);
            formData.append('email', profileForm.email);
            formData.append('bio', profileForm.bio);

            const response = await userService.updateProfile(formData);
            if (response.success) {
                toast.success('Profile updated successfully');
                updateUser(response.user); // Update global state
                setProfileModalOpen(false);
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
                updateUser(response.user); // Update global state
            }
        } catch (error) {
            toast.error('Failed to upload avatar');
        } finally {
            setLoading(false);
        }
    };

    const [settings, setSettings] = useState(() => {
        const savedSettings = localStorage.getItem('userSettings');
        return savedSettings ? JSON.parse(savedSettings) : {
            emailNotifications: true,
            pushNotifications: false,
            darkMode: true,
            publicProfile: true,
            twoFactor: false,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const toggleSetting = (key) => {
        const newSettings = { ...settings, [key]: !settings[key] };
        setSettings(newSettings);
        localStorage.setItem('userSettings', JSON.stringify(newSettings));

        if (key === 'darkMode') {
            document.documentElement.setAttribute('data-theme', newSettings.darkMode ? 'dark' : 'light');
        }

        toast.success(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} updated`);
    };

    const handleTimezoneChange = (e) => {
        const newSettings = { ...settings, timezone: e.target.value };
        setSettings(newSettings);
        localStorage.setItem('userSettings', JSON.stringify(newSettings));
        toast.success('Timezone updated');
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const response = await userService.updatePassword({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });

            if (response.success) {
                toast.success('Password updated successfully');
                setPasswordModalOpen(false);
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.')) {
            return;
        }

        try {
            const response = await userService.deleteAccount();
            if (response.success) {
                toast.success('Account deleted successfully');
                logout();
                navigate('/login');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete account');
        }
    };

    const timezones = [
        'UTC',
        'America/New_York',
        'America/Chicago',
        'America/Denver',
        'America/Los_Angeles',
        'Europe/London',
        'Europe/Paris',
        'Europe/Berlin',
        'Asia/Dubai',
        'Asia/Tokyo',
        'Asia/Shanghai',
        'Australia/Sydney',
        'Africa/Cairo'
    ];

    const SettingItem = ({ icon: Icon, title, desc, checked, onChange, isDanger, value, onValueChange, type = 'toggle' }) => (
        <div className="setting-item">
            <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center', flex: 1 }}>
                <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-md)',
                    background: isDanger ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-card)',
                    color: isDanger ? 'var(--error)' : 'var(--accent-purple)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Icon size={18} />
                </div>
                <div className="setting-item-info">
                    <span className="setting-item-title" style={{ color: isDanger ? 'var(--error)' : 'var(--text-primary)' }}>{title}</span>
                    <span className="setting-item-desc">{desc}</span>
                </div>
            </div>
            {type === 'toggle' && onChange && (
                <label className="switch">
                    <input type="checkbox" checked={checked} onChange={onChange} />
                    <span className="slider round"></span>
                </label>
            )}
            {type === 'select' && onValueChange && (
                <select
                    value={value}
                    onChange={onValueChange}
                    style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        color: 'var(--text-primary)',
                        fontSize: '13px',
                        cursor: 'pointer'
                    }}
                >
                    {timezones.map(tz => (
                        <option key={tz} value={tz}>{tz}</option>
                    ))}
                </select>
            )}
            {type === 'button' && (
                <Button variant="ghost" size="sm" onClick={onChange}>
                    {isDanger ? 'Delete' : 'Change'}
                </Button>
            )}
        </div>
    );

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Settings"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => setTaskModalOpen(true)}
                />

                <div className="settings-container">
                    {/* Profile Section */}
                    <div>
                        <h2 className="settings-section-title">Profile Information</h2>
                        <p className="settings-section-desc">Manage your personal account details.</p>

                        <div className="settings-card">
                            <div className="setting-item" style={{ padding: '20px' }}>
                                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flex: 1 }}>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{
                                            width: 80,
                                            height: 80,
                                            borderRadius: '50%',
                                            background: 'var(--bg-secondary)',
                                            backgroundImage: user?.avatar ? `url(${user.avatar})` : 'none',
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '24px',
                                            fontWeight: 700,
                                            border: '3px solid var(--accent-purple)'
                                        }}>
                                            {!user?.avatar && (user?.fullName?.[0] || 'U')}
                                        </div>
                                        <label style={{
                                            position: 'absolute',
                                            bottom: 0,
                                            right: 0,
                                            width: 28,
                                            height: 28,
                                            borderRadius: '50%',
                                            background: 'var(--accent-purple)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            border: '2px solid var(--bg-main)'
                                        }}>
                                            <FiPlus size={14} color="white" />
                                            <input type="file" hidden onChange={handleAvatarUpload} accept="image/*" />
                                        </label>
                                    </div>
                                    <div className="setting-item-info">
                                        <span className="setting-item-title" style={{ fontSize: '18px' }}>{user?.fullName}</span>
                                        <span className="setting-item-desc">{user?.email}</span>
                                    </div>
                                </div>
                                <Button variant="secondary" size="sm" onClick={() => setProfileModalOpen(true)}>Edit Profile</Button>
                            </div>

                            <SettingItem
                                icon={FiKey}
                                title="Password"
                                desc="Change your account password"
                                type="button"
                                onChange={() => setPasswordModalOpen(true)}
                            />
                        </div>
                    </div>

                    {/* General Preferences */}
                    <div>
                        <h2 className="settings-section-title">General Preferences</h2>
                        <p className="settings-section-desc">Manage your application experience and default behaviors.</p>

                        <div className="settings-card">
                            <SettingItem
                                icon={FiMoon}
                                title="Dark Mode"
                                desc="Adjust the interface appearance for low light environments."
                                checked={settings.darkMode}
                                onChange={() => toggleSetting('darkMode')}
                            />
                            <SettingItem
                                icon={FiGlobe}
                                title="Timezone"
                                desc="Set your local timezone for deadline calculations."
                                type="select"
                                value={settings.timezone}
                                onValueChange={handleTimezoneChange}
                            />
                        </div>
                    </div>

                    {/* Notification Settings */}
                    <div>
                        <h2 className="settings-section-title">Notifications</h2>
                        <p className="settings-section-desc">Control how you receive updates about your tasks and projects.</p>

                        <div className="settings-card">
                            <SettingItem
                                icon={FiBell}
                                title="Email Notifications"
                                desc="Receive updates and reminders via email."
                                checked={settings.emailNotifications}
                                onChange={() => toggleSetting('emailNotifications')}
                            />
                            <SettingItem
                                icon={FiBell}
                                title="Push Notifications"
                                desc="Get real-time browser notifications for important updates."
                                checked={settings.pushNotifications}
                                onChange={() => toggleSetting('pushNotifications')}
                            />
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div>
                        <h2 className="settings-section-title">Security</h2>
                        <p className="settings-section-desc">Enhance your account protection and privacy.</p>

                        <div className="settings-card">
                            <SettingItem
                                icon={FiShield}
                                title="Two-Factor Authentication"
                                desc="Add an extra layer of security to your account."
                                checked={settings.twoFactor}
                                onChange={() => {
                                    toggleSetting('twoFactor');
                                    if (!settings.twoFactor) {
                                        toast('2FA has been enabled');
                                    }
                                }}
                            />
                            <SettingItem
                                icon={FiGlobe}
                                title="Public Profile"
                                desc="Allow others to view your profile information."
                                checked={settings.publicProfile}
                                onChange={() => toggleSetting('publicProfile')}
                            />
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div>
                        <h2 className="settings-section-title" style={{ color: 'var(--error)' }}>Danger Zone</h2>
                        <p className="settings-section-desc">Irreversible actions that affect your account.</p>

                        <div className="settings-card" style={{ borderColor: 'var(--error)' }}>
                            <SettingItem
                                icon={FiTrash2}
                                title="Delete Account"
                                desc="Permanently delete your account and all associated data."
                                isDanger
                                type="button"
                                onChange={() => {
                                    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                                        toast.error('Account deletion feature coming soon');
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </main>

            {/* Password Change Modal */}
            <Modal isOpen={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} size="small">
                <div style={{ padding: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Change Password</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
                        Enter your current password and choose a new one.
                    </p>

                    <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>
                                Current Password
                            </label>
                            <input
                                type="password"
                                value={passwordForm.currentPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'var(--text-primary)',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>
                                New Password
                            </label>
                            <input
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                required
                                minLength={6}
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'var(--text-primary)',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                value={passwordForm.confirmPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'var(--text-primary)',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                            <Button type="submit" style={{ flex: 1 }}>Save Password</Button>
                            <Button variant="ghost" onClick={() => setPasswordModalOpen(false)}>Cancel</Button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* Profile Edit Modal */}
            <Modal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} size="small">
                <div style={{ padding: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Edit Profile</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
                        Update your identity and contact information.
                    </p>

                    <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={profileForm.fullName}
                                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'white',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={profileForm.email}
                                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'white',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                            <Button type="submit" disabled={loading} style={{ flex: 1 }}>
                                {loading ? 'Saving...' : 'Update Profile'}
                            </Button>
                            <Button variant="ghost" onClick={() => setProfileModalOpen(false)}>Cancel</Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={() => { }}
            />
        </div>
    );
};

export default SettingsPage;
