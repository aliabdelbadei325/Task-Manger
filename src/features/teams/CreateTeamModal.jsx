import { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button';
import workspaceService from '../../services/workspaceService';
import userService from '../../services/userService';
import toast from 'react-hot-toast';

const CreateTeamModal = ({ isOpen, onClose, onTeamCreated, workspace = null }) => {
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });

    useEffect(() => {
        if (isOpen) {
            const fetchData = async () => {
                try {
                    const response = await userService.getUsers();
                    if (response.success) {
                        setUsers(response.users);
                    }
                } catch (error) {
                    console.error('Failed to fetch users:', error);
                }
            };

            fetchData();

            if (workspace) {
                setFormData({
                    name: workspace.name || '',
                    description: workspace.description || ''
                });
                setSelectedMembers(workspace.members?.map(m => m.user?._id || m.user) || []);
            } else {
                setFormData({ name: '', description: '' });
                setSelectedMembers([]);
            }
        }
    }, [isOpen, workspace]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const toggleMember = (userId) => {
        setSelectedMembers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name) return toast.error('Team name is required');

        setLoading(true);
        try {
            let response;
            if (workspace) {
                // Update mode
                response = await workspaceService.updateWorkspace(workspace._id, {
                    ...formData,
                    members: selectedMembers
                });
            } else {
                // Create mode
                response = await workspaceService.createWorkspace({
                    ...formData,
                    members: selectedMembers
                });
            }

            if (response.success) {
                toast.success(workspace ? 'Team updated successfully!' : 'Team created successfully!');
                onTeamCreated(response.workspace);
                onClose();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to process team');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={workspace ? "Edit Team Workspace" : "Create New Team Workspace"}
            size="md"
        >
            <form onSubmit={handleSubmit} className="team-form">
                <Input
                    label="Team Name"
                    name="name"
                    placeholder="e.g. Marketing, Development, HR"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                    <label className="input-label" style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>Description</label>
                    <textarea
                        name="description"
                        className="form-input"
                        placeholder="What is this team about?"
                        style={{
                            minHeight: 100,
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-lg)',
                            padding: 'var(--space-3)',
                            color: 'var(--text-primary)',
                            width: '100%',
                            outline: 'none',
                            fontSize: '14px'
                        }}
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group" style={{ marginBottom: 'var(--space-6)' }}>
                    <label className="input-label" style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>Add Team Members</label>
                    <div style={{
                        maxHeight: '150px',
                        overflowY: 'auto',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 'var(--space-2)'
                    }}>
                        {users.map(u => (
                            <div
                                key={u._id}
                                onClick={() => toggleMember(u._id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    background: selectedMembers.includes(u._id) ? 'var(--accent-purple-light)' : 'transparent',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: 'var(--accent-purple)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '12px'
                                }}>
                                    {u.fullName[0]}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{u.fullName}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{u.email}</div>
                                </div>
                                {selectedMembers.includes(u._id) && (
                                    <div style={{ color: 'var(--accent-purple)' }}>✓</div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
                    <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" type="submit" loading={loading}>{workspace ? 'Update Team' : 'Create Team'}</Button>
                </div>
            </form>
        </Modal>
    );
};

export default CreateTeamModal;
