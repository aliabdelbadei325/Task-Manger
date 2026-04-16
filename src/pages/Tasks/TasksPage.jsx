import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiMoreVertical, FiClock, FiMessageSquare } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import TaskDetailModal from '../../features/tasks/TaskDetailModal';
import taskService from '../../services/taskService';
import projectService from '../../services/projectService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Tasks.css';

const TasksPage = () => {
    const { user, activeWorkspace } = useAuth();
    const isManager = user?.role === 'manager' || user?.role === 'admin';
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [initialStatus, setInitialStatus] = useState('todo');
    const [tasks, setTasks] = useState({
        todo: [],
        'in-progress': [],
        done: []
    });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [draggingTaskId, setDraggingTaskId] = useState(null);
    const [dragOverColumn, setDragOverColumn] = useState(null);
    const [viewType, setViewType] = useState('kanban'); // 'kanban' or 'list'
    const [projects, setProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState('all');
    const [selectedTag, setSelectedTag] = useState('all');
    const [searchParams, setSearchParams] = useSearchParams();

    const fetchTasks = async () => {
        if (!activeWorkspace?._id) return;
        setLoading(true);
        try {
            // Fetch tasks for the active workspace
            const response = await taskService.getTasks({ workspaceId: activeWorkspace._id });
            if (response.success) {
                const grouped = {
                    todo: response.tasks.filter(t => t.status === 'todo'),
                    'in-progress': response.tasks.filter(t => (t.status === 'in-progress' || t.status === 'in-progres')),
                    done: response.tasks.filter(t => t.status === 'done')
                };
                setTasks(grouped);
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setTimeout(() => setLoading(false), 500); // Small delay for smoother transition
        }
    };

    const fetchProjects = async () => {
        if (!activeWorkspace?._id) return;
        try {
            const response = await projectService.getProjects(activeWorkspace._id);
            if (response.success) {
                setProjects(response.projects || []);
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
        }
    };

    useEffect(() => {
        fetchTasks();
        fetchProjects();
    }, [activeWorkspace?._id]);

    // Handle deep-linking to task details via query param taskId
    useEffect(() => {
        const taskId = searchParams.get('taskId');
        if (taskId && !loading) {
            const allTasks = [...tasks.todo, ...tasks['in-progress'], ...tasks.done];
            const taskToOpen = allTasks.find(t => t._id === taskId);
            if (taskToOpen) {
                setSelectedTask(taskToOpen);
                setDetailModalOpen(true);
            }
        }
    }, [searchParams, tasks, loading]);

    const handleAddTask = (status = 'todo') => {
        setInitialStatus(status);
        setTaskModalOpen(true);
    };

    const handleTaskClick = (task) => {
        setSelectedTask(task);
        setDetailModalOpen(true);
    };

    const onDragStart = (e, taskId) => {
        setDraggingTaskId(taskId);
        e.dataTransfer.setData('taskId', taskId);
        e.target.style.opacity = '0.5';
    };

    const onDragEnd = (e) => {
        e.target.style.opacity = '1';
        setDraggingTaskId(null);
    };

    const onDragOver = (e) => {
        e.preventDefault();
    };

    const onDragEnter = (e, columnId) => {
        e.preventDefault();
        setDragOverColumn(columnId);
    };

    const onDragLeave = (e) => {
        e.preventDefault();
        setDragOverColumn(null);
    };

    const onDrop = async (e, newStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');

        // Optimistic update
        setTasks(prev => {
            const newState = { ...prev };
            let updatedTask = null;

            Object.keys(newState).forEach(status => {
                const foundIndex = newState[status].findIndex(t => t._id === taskId);
                if (foundIndex !== -1) {
                    updatedTask = { ...newState[status][foundIndex], status: newStatus };
                    newState[status].splice(foundIndex, 1);
                }
            });

            if (updatedTask) {
                newState[newStatus].push(updatedTask);
            }
            return newState;
        });

        setDragOverColumn(null);

        try {
            await taskService.updateTask(taskId, { status: newStatus });
            toast.success(`Task moved to ${newStatus}`);
        } catch (error) {
            toast.error('Failed to update task status');
            fetchTasks(); // Revert on failure
        }
    };

    const filterTasks = (taskList) => {
        let filtered = taskList;
        if (searchQuery) {
            filtered = filtered.filter(t =>
                t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.project?.name?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        if (selectedProjectId !== 'all') {
            filtered = filtered.filter(t => t.project?._id === selectedProjectId);
        }
        if (selectedTag !== 'all') {
            filtered = filtered.filter(t => (t.labels || []).includes(selectedTag));
        }
        return filtered;
    };

    const isDueSoon = (dueDate) => {
        if (!dueDate) return false;
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 3;
    };

    const getAllTags = () => {
        const allTasks = [...tasks.todo, ...tasks['in-progress'], ...tasks.done];
        return [...new Set(allTasks.flatMap(t => t.labels || []))];
    };

    const columns = [
        { id: 'todo', title: 'To Do', color: '#7c3aed' },
        { id: 'in-progress', title: 'In Progress', color: '#f59e0b' },
        { id: 'done', title: 'Completed', color: '#22c55e' }
    ];

    if (loading) {
        return (
            <div className="dashboard">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <main className="dashboard-main">
                    <Navbar title="Task Management" onMenuClick={() => setSidebarOpen(true)} />
                    <div className="tasks-page" style={{ padding: '40px' }}>
                        <div className="skeleton" style={{ height: '100%', width: '100%', borderRadius: '24px' }} />
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Task Management"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={isManager ? () => handleAddTask('todo') : null}
                    onSearch={(q) => setSearchQuery(q)}
                />

                <div className="tasks-page">
                    <div className="tasks-header">
                        <div className="tasks-filters">
                            <div className="tasks-view-toggle">
                                <button
                                    className={`view-btn ${viewType === 'kanban' ? 'active' : ''}`}
                                    onClick={() => setViewType('kanban')}
                                >
                                    Kanban
                                </button>
                                <button
                                    className={`view-btn ${viewType === 'list' ? 'active' : ''}`}
                                    onClick={() => setViewType('list')}
                                >
                                    List
                                </button>
                            </div>

                            <select
                                className="form-input"
                                style={{ width: '180px', padding: '6px 12px', fontSize: '12px' }}
                                value={selectedProjectId}
                                onChange={(e) => setSelectedProjectId(e.target.value)}
                            >
                                <option value="all">All Projects</option>
                                {projects.map(p => (
                                    <option key={p._id} value={p._id}>{p.name}</option>
                                ))}
                            </select>

                            <select
                                className="form-input"
                                style={{ width: '150px', padding: '6px 12px', fontSize: '12px' }}
                                value={selectedTag}
                                onChange={(e) => setSelectedTag(e.target.value)}
                            >
                                <option value="all">All Tags</option>
                                {getAllTags().map(tag => (
                                    <option key={tag} value={tag}>{tag}</option>
                                ))}
                            </select>
                        </div>
                        <div className="tasks-actions">
                            {isManager && <Button variant="primary" size="sm" icon={<FiPlus />}>Add Column</Button>}
                        </div>
                    </div>

                    {viewType === 'kanban' ? (
                        <div className="kanban-board">
                            {columns.map(column => (
                                <div
                                    key={column.id}
                                    className={`kanban-column ${dragOverColumn === column.id ? 'drag-over' : ''}`}
                                    onDragOver={onDragOver}
                                    onDragEnter={(e) => onDragEnter(e, column.id)}
                                    onDragLeave={onDragLeave}
                                    onDrop={(e) => onDrop(e, column.id)}
                                >
                                    <div className="column-header">
                                        <div className="column-title-wrapper">
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: column.color }} />
                                            <h3 className="column-title">{column.title}</h3>
                                            <span className="column-count">{filterTasks(tasks[column.id] || []).length}</span>
                                        </div>
                                        <button className="header-btn" style={{ width: 24, height: 24, padding: 0, border: 'none' }}>
                                            <FiMoreVertical size={14} />
                                        </button>
                                    </div>

                                    <div className="column-tasks">
                                        {filterTasks(tasks[column.id] || []).map(task => (
                                            <div
                                                key={task._id}
                                                className={`task-card ${draggingTaskId === task._id ? 'is-dragging' : ''}`}
                                                draggable
                                                onDragStart={(e) => onDragStart(e, task._id)}
                                                onDragEnd={onDragEnd}
                                                onClick={() => handleTaskClick(task)}
                                                style={{ cursor: 'grab' }}
                                            >
                                                <div className="task-card-header">
                                                    <span className={`task-tag priority-${task.priority || 'medium'}`}>
                                                        {task.priority || 'Medium'}
                                                    </span>
                                                    {isDueSoon(task.dueDate) && task.status !== 'done' && (
                                                        <span style={{
                                                            fontSize: '9px',
                                                            background: 'rgba(239, 68, 68, 0.1)',
                                                            color: '#ef4444',
                                                            padding: '2px 6px',
                                                            borderRadius: '4px',
                                                            fontWeight: 600,
                                                            border: '1px solid rgba(239, 68, 68, 0.2)'
                                                        }}>
                                                            DUE SOON
                                                        </span>
                                                    )}
                                                    <button className="header-btn" style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'none' }}>
                                                        <FiMoreVertical size={14} />
                                                    </button>
                                                </div>
                                                <h4 className="task-card-title">{task.title}</h4>
                                                {task.project && (
                                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: task.project.color }} />
                                                        {task.project.name}
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: 'var(--space-3)' }}>
                                                    {(task.labels || []).slice(0, 2).map((label, idx) => (
                                                        <span key={idx} style={{
                                                            fontSize: '9px',
                                                            background: 'rgba(124, 58, 237, 0.1)',
                                                            color: 'var(--accent-purple)',
                                                            padding: '2px 6px',
                                                            borderRadius: '4px',
                                                            textTransform: 'uppercase',
                                                            fontWeight: 600
                                                        }}>
                                                            {label}
                                                        </span>
                                                    ))}
                                                    {(task.labels || []).length > 2 && <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>+{task.labels.length - 2}</span>}
                                                </div>

                                                <div className="task-card-footer">
                                                    <div className="task-stats">
                                                        <div className="task-stat">
                                                            <FiClock size={12} />
                                                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                                        </div>
                                                        {(task.comments?.length > 0) && (
                                                            <div className="task-stat">
                                                                <FiMessageSquare size={12} />
                                                                {task.comments.length}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="task-assignee">
                                                        <div className="assignee-avatar" title={task.assignee?.fullName || 'Unassigned'}>
                                                            {task.assignee?.fullName ? task.assignee.fullName.split(' ').map(n => n[0]).join('') : '?'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {isManager && (
                                            <Button
                                                variant="ghost"
                                                fullWidth
                                                style={{ marginTop: 'var(--space-2)', border: '1px dashed var(--border-color)', color: 'var(--text-muted)' }}
                                                icon={<FiPlus />}
                                                onClick={() => handleAddTask(column.id)}
                                            >
                                                Add Task
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="tasks-list-view">
                            <table className="tasks-table">
                                <thead>
                                    <tr>
                                        <th>Task Name</th>
                                        <th>Project</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Assignee</th>
                                        <th>Due Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filterTasks([...tasks.todo, ...tasks['in-progress'], ...tasks.done]).map(task => (
                                        <tr key={task._id} onClick={() => handleTaskClick(task)} style={{ cursor: 'pointer' }}>
                                            <td style={{ fontWeight: 500 }}>{task.title}</td>
                                            <td>
                                                {task.project ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: task.project.color }} />
                                                        {task.project.name}
                                                    </div>
                                                ) : 'None'}
                                            </td>
                                            <td>
                                                <span className={`task-tag priority-${task.priority || 'medium'}`} style={{ fontSize: '10px' }}>
                                                    {task.priority || 'medium'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${task.status}`}>
                                                    {task.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div className="assignee-avatar" style={{ width: 20, height: 20, fontSize: '9px' }}>
                                                        {task.assignee?.fullName ? task.assignee.fullName.split(' ').map(n => n[0]).join('') : '?'}
                                                    </div>
                                                    {task.assignee?.fullName || 'Unassigned'}
                                                </div>
                                            </td>
                                            <td style={{ color: 'var(--text-muted)' }}>
                                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={fetchTasks}
                initialStatus={initialStatus}
            />

            <TaskDetailModal
                isOpen={detailModalOpen}
                onClose={() => setDetailModalOpen(false)}
                task={selectedTask}
                onTaskUpdated={fetchTasks}
            />
        </div >
    );
};

export default TasksPage;
