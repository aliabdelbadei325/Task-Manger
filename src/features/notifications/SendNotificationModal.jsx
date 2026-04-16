import { useState, useEffect } from 'react';
import { FiBell, FiUsers, FiAlertCircle, FiInfo } from 'react-icons/fi';
import Modal from '../../components/common/Modal/Modal';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import notificationService from '../../services/notificationService';
import toast from 'react-hot-toast';

const SendNotificationModal = ({ isOpen, onClose, onNotificationSent }) => {
    const { activeWorkspace } = useAuth();
    const [loading, setLoading] = useState(false);
    const [members, setMembers] = useState([]);
    const [formData, setFormData] = useState({
        recipients: 'all',
        title: '',
        message: '',
        type: 'announcement'
    });

    useEffect(() => {
        if (isOpen && activeWorkspace?._id) {
            fetchMembers();
            // Reset form
            setFormData({
                recipients: 'all',
                title: '',
                message: '',
                type: 'announcement'
            });
        }
    }, [isOpen, activeWorkspace]);

    const fetchMembers = async () => {
        try {
            const response = await userService.getUsers({ workspaceId: activeWorkspace._id });
            if (response.success) {
                setMembers(response.users);
            }
        } catch (error) {
            console.error('Failed to fetch members:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.message.trim()) {
            toast.error('Please fill all fields');
            return;
        }

        setLoading(true);
        try {
            const response = await notificationService.sendNotification({
                workspaceId: activeWorkspace._id,
                recipients: formData.recipients,
                title: formData.title,
                message: formData.message,
                type: formData.type
            });

            if (response.success) {
                toast.success(response.message || 'Notification sent successfully');
                onClose();
                if (onNotificationSent) onNotificationSent();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send notification');
        } finally {
            setLoading(false);
        }
    };

    const notificationTypes = [
        { value: 'announcement', label: 'Announcement', icon: <FiBell />, color: 'var(--info)' },
        { value: 'reminder', label: 'Reminder', icon: <FiAlertCircle />, color: 'var(--warning)' },
        { value: 'alert', label: 'Alert', icon: <FiInfo />, color: 'var(--error)' }
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="medium">
            <div style={{ padding: '24px' }}>
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <FiBell size={24} color="var(--accent-purple)" />
                        Send Notification
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Send an announcement or reminder to your team members
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Notification Type */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                            Notification Type
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                            {notificationTypes.map(type => (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, type: type.value })}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        border: `2px solid ${formData.type === type.value ? type.color : 'var(--border-color)'}`,
                                        background: formData.type === type.value ? `${type.color}15` : 'var(--bg-card)',
                                        color: formData.type === type.value ? type.color : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s',
                                        fontSize: '13px',
                                        fontWeight: 500
                                    }}
                                >
                                    {type.icon}
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Recipients */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                            Send To
                        </label>
                        <select
                            value={formData.recipients}
                            onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                            style={{
                                width: '100%',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                padding: '12px',
                                color: 'var(--text-primary)',
                                fontSize: '14px'
                            }}
                        >
                            <option value="all">All Team Members ({members.length})</option>
                            {members.map(member => (
                                <option key={member._id} value={member._id}>
                                    {member.fullName} ({member.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Title */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                            Title *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g., Team Meeting Tomorrow"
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

                    {/* Message */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                            Message *
                        </label>
                        <textarea
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Write your message here..."
                            required
                            rows={4}
                            style={{
                                width: '100%',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                padding: '12px',
                                color: 'var(--text-primary)',
                                fontSize: '14px',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <Button type="submit" disabled={loading} style={{ flex: 1 }}>
                            {loading ? 'Sending...' : 'Send Notification'}
                        </Button>
                        <Button variant="ghost" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default SendNotificationModal;
