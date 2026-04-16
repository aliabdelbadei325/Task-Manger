import { useState, useEffect } from 'react';
import { FiX, FiEdit2, FiTrash2, FiPlus, FiCheck, FiClock, FiUsers, FiTarget } from 'react-icons/fi';
import Modal from '../../components/common/Modal/Modal';
import Button from '../../components/common/Button';
import taskService from '../../services/taskService';
import projectService from '../../services/projectService';
import { useAuth } from '../../context/AuthContext';
import TaskDetailModal from '../tasks/TaskDetailModal';
import toast from 'react-hot-toast';

const ProjectDetailModal = ({ isOpen, onClose, project, onProjectUpdated }) => {
    const { activeWorkspace, user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [taskDetailOpen, setTaskDetailOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [editForm, setEditForm] = useState({
        name: '',
        description: '',
        color: ''
    });

    useEffect(() => {
        if (isOpen && project) {
            setEditForm({
                name: project.name || '',
                description: project.description || '',
                color: project.color || '#7c3aed'
            });
            fetchProjectTasks();
        }
    }, [isOpen, project]);

    const fetchProjectTasks = async () => {
        if (!project?._id || !activeWorkspace?._id) return;
        setLoading(true);
        try {
            const response = await taskService.getTasks({
                workspaceId: activeWorkspace._id,
                projectId: project._id
            });
            if (response.success) {
                setTasks(response.tasks || []);
            }
        } catch (error) {
            console.error('Error fetching project tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTaskClick = (task) => {
        setSelectedTask(task);
        setTaskDetailOpen(true);
    };

    const handleUpdateProject = async () => {
        try {
            const response = await projectService.updateProject(project._id, editForm);
            if (response.success) {
                toast.success('Project updated successfully');
                setIsEditing(false);
                onProjectUpdated?.();
            }
        } catch (error) {
            toast.error('Failed to update project');
        }
    };

    const handleDeleteProject = async () => {
        if (!window.confirm('Are you sure you want to delete this project? All tasks will be unassigned from it.')) return;

        try {
            const response = await projectService.deleteProject(project._id);
            if (response.success) {
                toast.success('Project deleted successfully');
                onClose();
                onProjectUpdated?.();
            }
        } catch (error) {
            toast.error('Failed to delete project');
        }
    };

    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const totalTasks = tasks.length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const tasksByStatus = {
        todo: tasks.filter(t => t.status === 'todo'),
        'in-progress': tasks.filter(t => t.status === 'in-progress'),
        done: tasks.filter(t => t.status === 'done')
    };

    if (!project) return null;

    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose} size="large">
                <div style={{ display: 'flex', flexDirection: 'column', height: '80vh' }}>
                    {/* Header */}
                    <div style={{
                        padding: '24px',
                        borderBottom: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start'
                    }}>
                        <div style={{ flex: 1 }}>
                            {isEditing ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <input
                                        type="text"
                                        value={editForm.name}
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                        style={{
                                            background: 'var(--bg-secondary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '8px',
                                            padding: '12px',
                                            fontSize: '20px',
                                            fontWeight: 700,
                                            color: 'var(--text-primary)'
                                        }}
                                    />
                                    <textarea
                                        value={editForm.description}
                                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                        placeholder="Project description..."
                                        rows={2}
                                        style={{
                                            background: 'var(--bg-secondary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '8px',
                                            padding: '12px',
                                            fontSize: '14px',
                                            color: 'var(--text-primary)',
                                            resize: 'vertical'
                                        }}
                                    />
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Color:</span>
                                        <input
                                            type="color"
                                            value={editForm.color}
                                            onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                                            style={{ width: '40px', height: '40px', borderRadius: '8px', cursor: 'pointer' }}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: project.color }} />
                                        {project.name}
                                    </h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                                        {project.description || 'No description provided'}
                                    </p>
                                </>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                            {isEditing ? (
                                <>
                                    <Button size="sm" onClick={handleUpdateProject}>Save</Button>
                                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
                                </>
                            ) : (
                                <>
                                    {isManager && (
                                        <>
                                            <button onClick={() => setIsEditing(true)} className="header-btn" style={{ padding: '8px' }}>
                                                <FiEdit2 size={16} />
                                            </button>
                                            <button onClick={handleDeleteProject} className="header-btn" style={{ padding: '8px', color: 'var(--error)' }}>
                                                <FiTrash2 size={16} />
                                            </button>
                                        </>
                                    )}
                                </>
                            )}
                            <button onClick={onClose} className="header-btn" style={{ padding: '8px' }}>
                                <FiX size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div style={{
                        padding: '20px 24px',
                        background: 'var(--bg-secondary)',
                        borderBottom: '1px solid var(--border-color)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '16px'
                    }}>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress</div>
                            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-purple)' }}>{progress}%</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Tasks</div>
                            <div style={{ fontSize: '20px', fontWeight: 700 }}>{totalTasks}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Completed</div>
                            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--success)' }}>{completedTasks}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>In Progress</div>
                            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-purple)' }}>{tasksByStatus['in-progress'].length}</div>
                        </div>
                    </div>

                    {/* Tasks List */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Project Tasks</h3>
                            {isManager && (
                                <Button size="sm" icon={<FiPlus />} onClick={() => {/* TODO: Add task to this project */ }}>
                                    Add Task
                                </Button>
                            )}
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                Loading tasks...
                            </div>
                        ) : tasks.length === 0 ? (
                            <div style={{
                                textAlign: 'center',
                                padding: '60px 20px',
                                background: 'var(--bg-secondary)',
                                borderRadius: '16px',
                                border: '2px dashed var(--border-color)'
                            }}>
                                <FiTarget size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
                                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No tasks in this project yet</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '8px' }}>Create tasks and assign them to this project</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {tasks.map(task => (
                                    <div
                                        key={task._id}
                                        onClick={() => handleTaskClick(task)}
                                        style={{
                                            padding: '16px',
                                            background: 'var(--bg-card)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-purple)'}
                                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                                    >
                                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                            <div style={{
                                                width: '20px',
                                                height: '20px',
                                                borderRadius: '6px',
                                                border: '2px solid var(--border-color)',
                                                background: task.status === 'done' ? 'var(--success)' : 'transparent',
                                                borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border-color)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                {task.status === 'done' && <FiCheck size={12} color="white" />}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{
                                                    fontWeight: 500,
                                                    marginBottom: '4px',
                                                    textDecoration: task.status === 'done' ? 'line-through' : 'none',
                                                    color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)'
                                                }}>
                                                    {task.title}
                                                </div>
                                                <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                                                    <span className={`task-priority priority-${task.priority}`} style={{
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        background: 'var(--bg-secondary)'
                                                    }}>
                                                        {task.priority}
                                                    </span>
                                                    {task.dueDate && (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <FiClock size={11} />
                                                            {new Date(task.dueDate).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                    {task.assignee && (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <FiUsers size={11} />
                                                            {task.assignee.fullName}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </Modal>

            {/* Task Detail Modal */}
            <TaskDetailModal
                isOpen={taskDetailOpen}
                onClose={() => setTaskDetailOpen(false)}
                task={selectedTask}
                onTaskUpdated={fetchProjectTasks}
            />
        </>
    );
};

export default ProjectDetailModal;
