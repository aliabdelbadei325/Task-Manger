import { useState, useEffect } from 'react';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import projectService from '../../services/projectService';
import taskService from '../../services/taskService';
import userService from '../../services/userService';
import workspaceService from '../../services/workspaceService';
import toast from 'react-hot-toast';

const CreateTaskModal = ({ isOpen, onClose, onTaskCreated, initialStatus = 'todo', initialDate = '' }) => {
    const { activeWorkspace, workspaces, refreshWorkspaces } = useAuth();
    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: initialStatus,
        priority: 'medium',
        dueDate: initialDate,
        project: '',
        assignee: '',
        workspaceId: activeWorkspace?._id || ''
    });

    useEffect(() => {
        if (isOpen) {
            refreshWorkspaces();
            const currentWsId = activeWorkspace?._id || formData.workspaceId;
            setFormData(prev => ({
                ...prev,
                status: initialStatus,
                dueDate: initialDate || prev.dueDate,
                workspaceId: currentWsId
            }));

            if (currentWsId) {
                fetchWorkspaceData(currentWsId);
            }
        }
    }, [isOpen, initialStatus, initialDate, activeWorkspace?._id]);

    // Fetch projects and members when workspace changes
    useEffect(() => {
        if (formData.workspaceId) {
            fetchWorkspaceData(formData.workspaceId);
        } else {
            setProjects([]);
            setMembers([]);
        }
    }, [formData.workspaceId]);

    // We use workspaces from useAuth, so we don't need a local fetchWorkspaces here
    // unless we want to force refresh it on open.

    const fetchWorkspaceData = async (wsId) => {
        try {
            const [projRes, userRes] = await Promise.all([
                projectService.getProjects(wsId),
                userService.getUsers({ workspaceId: wsId })
            ]);
            if (projRes.success) setProjects(projRes.projects);
            if (userRes.success) setMembers(userRes.users);
        } catch (error) {
            console.error('Error fetching workspace data:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title) return toast.error('Task title is required');
        if (!formData.workspaceId) return toast.error('Please select a team workspace');

        setLoading(true);
        try {
            const response = await taskService.createTask(formData);
            if (response.success) {
                toast.success('Task created successfully!');
                onTaskCreated(response.task);
                onClose();
                setFormData({
                    title: '',
                    description: '',
                    status: initialStatus,
                    priority: 'medium',
                    dueDate: '',
                    project: '',
                    assignee: '',
                    workspaceId: ''
                });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Task"
            size="lg"
        >
            <form onSubmit={handleSubmit} className="task-form">
                <Input
                    label="Task Title"
                    name="title"
                    placeholder="What needs to be done?"
                    value={formData.title}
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
                        placeholder="Add more details..."
                        style={{ minHeight: 80, background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)', color: 'var(--text-primary)', width: '100%', outline: 'none' }}
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                    <div className="form-group">
                        <label className="input-label">Project</label>
                        <select
                            name="project"
                            className="form-input"
                            value={formData.project}
                            onChange={handleChange}
                            disabled={!formData.workspaceId}
                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', height: '42px', padding: '0 var(--space-3)', width: '100%', color: 'white', borderRadius: 'var(--radius-md)', opacity: !formData.workspaceId ? 0.5 : 1 }}
                        >
                            <option value="">{formData.workspaceId ? 'Select Project' : 'Select Team First'}</option>
                            {projects.map(p => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="input-label">Assignee</label>
                        <select
                            name="assignee"
                            className="form-input"
                            value={formData.assignee}
                            onChange={handleChange}
                            disabled={!formData.workspaceId}
                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', height: '42px', padding: '0 var(--space-3)', width: '100%', color: 'white', borderRadius: 'var(--radius-md)', opacity: !formData.workspaceId ? 0.5 : 1 }}
                        >
                            <option value="">{formData.workspaceId ? 'Select Assignee' : 'Select Team First'}</option>
                            {members.map(m => (
                                <option key={m._id} value={m._id}>{m.fullName}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                    <div className="form-group">
                        <label className="input-label">Priority</label>
                        <select
                            name="priority"
                            className="form-input"
                            value={formData.priority}
                            onChange={handleChange}
                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', height: '42px', padding: '0 var(--space-3)', width: '100%', color: 'white', borderRadius: 'var(--radius-md)' }}
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>
                    <Input
                        label="Due Date"
                        name="dueDate"
                        type="date"
                        value={formData.dueDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
                    <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" type="submit" loading={loading}>Create Task</Button>
                </div>
            </form>
        </Modal>
    );
};

export default CreateTaskModal;
