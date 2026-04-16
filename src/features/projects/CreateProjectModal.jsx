import { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/index';
import { useAuth } from '../../context/AuthContext';
import projectService from '../../services/projectService';
import userService from '../../services/userService';
import toast from 'react-hot-toast';

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated }) => {
    const { activeWorkspace, workspaces } = useAuth();
    const [loading, setLoading] = useState(false);
    const [members, setMembers] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'active',
        color: '#7c3aed',
        members: [],
        workspaceId: activeWorkspace?._id || ''
    });

    useEffect(() => {
        if (isOpen) {
            if (activeWorkspace?._id) {
                setFormData(prev => ({ ...prev, workspaceId: activeWorkspace._id }));
                fetchMembers(activeWorkspace._id);
            }
        }
    }, [isOpen, activeWorkspace?._id]);

    const fetchWorkspaces = async () => {
        try {
            const response = await workspaceService.getWorkspaces();
            if (response.success) {
                setWorkspaces(response.workspaces);
                if (response.workspaces.length === 1) {
                    setFormData(prev => ({ ...prev, workspaceId: response.workspaces[0]._id }));
                }
            }
        } catch (error) {
            console.error('Error fetching workspaces:', error);
        }
    };

    const fetchMembers = async (wsId) => {
        try {
            const response = await userService.getUsers({ workspaceId: wsId });
            if (response.success) setMembers(response.users);
        } catch (error) {
            console.error('Error fetching members:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleMemberToggle = (userId) => {
        setFormData(prev => {
            const currentMembers = prev.members;
            if (currentMembers.includes(userId)) {
                return { ...prev, members: currentMembers.filter(id => id !== userId) };
            } else {
                return { ...prev, members: [...currentMembers, userId] };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name) return toast.error('Project name is required');
        if (!formData.workspaceId) return toast.error('Please select a team workspace');

        setLoading(true);
        try {
            const response = await projectService.createProject(formData);
            if (response.success) {
                toast.success('Project created successfully!');
                onProjectCreated(response.project);
                onClose();
                setFormData({
                    name: '',
                    description: '',
                    status: 'active',
                    color: '#7c3aed',
                    members: [],
                    workspaceId: ''
                });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Project"
            size="lg"
        >
            <form onSubmit={handleSubmit} className="project-form">
                <Input
                    label="Project Name"
                    name="name"
                    placeholder="Enter project name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                    <label className="input-label">Select Team Workspace</label>
                    <select
                        name="workspaceId"
                        className="form-input"
                        value={formData.workspaceId}
                        onChange={handleChange}
                        required
                        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', height: '42px', padding: '0 var(--space-3)', width: '100%', color: 'white', borderRadius: 'var(--radius-md)' }}
                    >
                        <option value="">Select Team</option>
                        {workspaces.map(ws => (
                            <option key={ws._id} value={ws._id}>{ws.name}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                    <label className="input-label">Description</label>
                    <textarea
                        name="description"
                        className="form-input"
                        placeholder="What is this project about?"
                        style={{ minHeight: 100, background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)', color: 'var(--text-primary)', width: '100%', outline: 'none' }}
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                    <div className="form-group">
                        <label className="input-label">Initial Status</label>
                        <select
                            name="status"
                            className="form-input"
                            value={formData.status}
                            onChange={handleChange}
                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', height: '42px', padding: '0 var(--space-3)', width: '100%', color: 'white', borderRadius: 'var(--radius-md)' }}
                        >
                            <option value="active">Active</option>
                            <option value="on-hold">On Hold</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="input-label">Theme Color</label>
                        <input
                            type="color"
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                            style={{ display: 'block', width: '100%', height: '42px', padding: '0', border: 'none', background: 'none', cursor: 'pointer' }}
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label className="input-label">Team Members</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', maxHeight: '150px', overflowY: 'auto', padding: 'var(--space-2)', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                        {members.map(member => (
                            <div
                                key={member._id}
                                onClick={() => handleMemberToggle(member._id)}
                                style={{
                                    padding: '4px 12px',
                                    borderRadius: '20px',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    background: formData.members.includes(member._id) ? 'var(--accent-purple)' : 'var(--bg-secondary)',
                                    color: 'white',
                                    border: '1px solid var(--border-color)'
                                }}
                            >
                                {member.fullName}
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
                    <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" type="submit" loading={loading}>Create Project</Button>
                </div>
            </form>
        </Modal>
    );
};

export default CreateProjectModal;
