import { useState, useEffect, useRef } from 'react';
import {
    FiX, FiCalendar, FiFlag, FiUser, FiPaperclip,
    FiMessageSquare, FiSend, FiClock, FiTrash2, FiFile, FiImage, FiFileText, FiCheckSquare, FiDownload
} from 'react-icons/fi';
import Modal from '../../components/common/Modal/Modal';
import Button from '../../components/common/Button';
import taskService from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Tag from '../../components/common/Tag';
import FilePreviewModal from '../../components/common/Modal/FilePreviewModal';

const TaskDetailModal = ({ isOpen, onClose, task, onTaskUpdated }) => {
    const { user } = useAuth();
    const isManager = user?.role === 'manager' || user?.role === 'admin';
    const [comment, setComment] = useState('');
    const [uploading, setUploading] = useState(false);
    const [localTask, setLocalTask] = useState(task);
    const [previewFile, setPreviewFile] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setLocalTask(task);
    }, [task]);

    const [subtaskTitle, setSubtaskTitle] = useState('');

    const handleAddSubtask = async (e) => {
        e.preventDefault();
        if (!subtaskTitle.trim()) return;
        try {
            const response = await taskService.addSubtask(localTask._id, subtaskTitle);
            if (response.success) {
                const updated = { ...localTask, subtasks: response.subtasks };
                setLocalTask(updated);
                onTaskUpdated(updated);
                setSubtaskTitle('');
                toast.success('Subtask added');
            }
        } catch (error) {
            toast.error('Failed to add subtask');
        }
    };

    const handleToggleSubtask = async (subtaskId) => {
        try {
            const response = await taskService.toggleSubtask(localTask._id, subtaskId);
            if (response.success) {
                const updated = { ...localTask, subtasks: response.subtasks };
                setLocalTask(updated);
                onTaskUpdated(updated);
            }
        } catch (error) {
            toast.error('Failed to toggle subtask');
        }
    };

    const handleDeleteSubtask = async (subtaskId) => {
        try {
            const response = await taskService.deleteSubtask(localTask._id, subtaskId);
            if (response.success) {
                const updated = { ...localTask, subtasks: response.subtasks };
                setLocalTask(updated);
                onTaskUpdated(updated);
                toast.success('Subtask deleted');
            }
        } catch (error) {
            toast.error('Failed to delete subtask');
        }
    };

    const [newLabel, setNewLabel] = useState('');

    const handleAddLabel = async (e) => {
        if (e.key === 'Enter' && newLabel.trim()) {
            const updatedLabels = [...(localTask.labels || []), newLabel.trim()];
            try {
                const response = await taskService.updateTask(localTask._id, { labels: updatedLabels });
                if (response.success) {
                    setLocalTask(prev => ({ ...prev, labels: updatedLabels }));
                    onTaskUpdated({ ...localTask, labels: updatedLabels });
                    setNewLabel('');
                    toast.success('Label added');
                }
            } catch (error) {
                toast.error('Failed to add label');
            }
        }
    };

    const handleDeleteLabel = async (labelToDelete) => {
        const updatedLabels = localTask.labels.filter(l => l !== labelToDelete);
        try {
            const response = await taskService.updateTask(localTask._id, { labels: updatedLabels });
            if (response.success) {
                setLocalTask(prev => ({ ...prev, labels: updatedLabels }));
                onTaskUpdated({ ...localTask, labels: updatedLabels });
                toast.success('Label removed');
            }
        } catch (error) {
            toast.error('Failed to remove label');
        }
    };

    if (!localTask) return null;

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        try {
            const response = await taskService.addComment(localTask._id, comment);
            if (response.success) {
                setLocalTask(prev => ({
                    ...prev,
                    comments: response.comments
                }));
                setComment('');
                toast.success('Comment added');
            }
        } catch (error) {
            toast.error('Failed to add comment');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await taskService.addAttachment(localTask._id, formData);
            if (response.success) {
                setLocalTask(prev => ({ ...prev, attachments: response.attachments }));
                onTaskUpdated({ ...localTask, attachments: response.attachments });
                toast.success('File attached successfully');
            }
        } catch (error) {
            toast.error('Failed to attach file');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDeleteAttachment = async (attachmentId) => {
        try {
            const response = await taskService.deleteAttachment(localTask._id, attachmentId);
            if (response.success) {
                setLocalTask(prev => ({ ...prev, attachments: response.attachments }));
                onTaskUpdated({ ...localTask, attachments: response.attachments });
                toast.success('Attachment removed');
            }
        } catch (error) {
            toast.error('Failed to remove attachment');
        }
    };

    const handleDownload = async (e, file) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            const response = await fetch(file.url);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            toast.success('Download started');
        } catch (error) {
            window.open(file.url, '_blank');
        }
    };

    const updateStatus = async (newStatus) => {
        try {
            const response = await taskService.updateStatus(localTask._id, newStatus);
            if (response.success) {
                const updated = { ...localTask, status: newStatus };
                setLocalTask(updated);
                onTaskUpdated(updated);
                toast.success(`Moved to ${newStatus}`);
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getFileIcon = (type) => {
        if (type === 'image') return <FiImage />;
        if (type === 'text' || type === 'application') return <FiFileText />;
        return <FiFile />;
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={localTask.title}
            size="lg"
        >
            <div className="task-detail-container" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
                {/* Main Content */}
                <div className="task-detail-main">
                    <div style={{ marginBottom: 'var(--space-6)' }}>
                        <h4 style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h4>
                        <div style={{
                            background: 'var(--bg-secondary)',
                            padding: 'var(--space-4)',
                            borderRadius: 'var(--radius-lg)',
                            lineHeight: 1.6,
                            color: 'var(--text-primary)'
                        }}>
                            {localTask.description || 'No description provided.'}
                        </div>
                    </div>

                    {/* Subtasks Section */}
                    <div style={{ marginBottom: 'var(--space-6)' }}>
                        <h4 style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FiCheckSquare /> Subtasks
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                            {(localTask.subtasks || []).map(s => (
                                <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', background: 'var(--bg-card)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                                    <input
                                        type="checkbox"
                                        checked={s.isCompleted}
                                        onChange={() => handleToggleSubtask(s._id)}
                                        style={{ cursor: 'pointer' }}
                                    />
                                    <span style={{
                                        flex: 1,
                                        fontSize: '13px',
                                        textDecoration: s.isCompleted ? 'line-through' : 'none',
                                        opacity: s.isCompleted ? 0.6 : 1
                                    }}>
                                        {s.title}
                                    </span>
                                    {isManager && (
                                        <button
                                            onClick={() => handleDeleteSubtask(s._id)}
                                            style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddSubtask} style={{ display: 'flex', gap: '10px' }}>
                            <input
                                value={subtaskTitle}
                                onChange={(e) => setSubtaskTitle(e.target.value)}
                                placeholder="Add a subtask..."
                                className="form-input"
                                style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'white' }}
                            />
                            <Button variant="secondary" type="submit" size="sm">Add</Button>
                        </form>
                    </div>

                    <div className="comments-section">
                        <h4 style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FiMessageSquare /> Activity & Comments
                        </h4>

                        <div className="comments-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginBottom: 'var(--space-6)', maxHeight: '300px', overflowY: 'auto' }}>
                            {(localTask.comments || []).map((c, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                        {c.user?.fullName?.[0] || 'U'}
                                    </div>
                                    <div style={{ flex: 1, background: 'var(--bg-card)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 600, fontSize: '13px' }}>{c.user?.fullName}</span>
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Just now'}</span>
                                        </div>
                                        <div style={{ fontSize: '13px' }}>{c.text}</div>
                                    </div>
                                </div>
                            ))}
                            {(!localTask.comments || localTask.comments.length === 0) && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center' }}>No comments yet.</p>
                            )}
                        </div>

                        <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '12px' }}>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Add a comment..."
                                style={{
                                    flex: 1,
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '12px',
                                    padding: '12px',
                                    color: 'white',
                                    minHeight: '42px',
                                    outline: 'none',
                                    resize: 'none'
                                }}
                            />
                            <Button variant="primary" type="submit" icon={<FiSend />} style={{ height: '42px' }}>Send</Button>
                        </form>
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="task-detail-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                    <div className="detail-group">
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>STATUS</label>
                        <select
                            value={localTask.status}
                            onChange={(e) => updateStatus(e.target.value)}
                            className="form-input"
                            style={{
                                width: '100%',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                color: 'white'
                            }}
                        >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Completed</option>
                        </select>
                    </div>

                    <div className="detail-group">
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>DETAILS</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                                <FiFlag color={localTask.priority === 'urgent' ? '#ef4444' : 'var(--text-muted)'} />
                                <span className={`task-tag priority-${localTask.priority || 'medium'}`} style={{ textTransform: 'capitalize' }}>{localTask.priority} Priority</span>
                                {!isManager && <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>(Read-only)</span>}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                                <FiCalendar />
                                <span>{localTask.dueDate ? new Date(localTask.dueDate).toLocaleDateString() : 'No due date'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                                <FiUser />
                                <span>{localTask.assignee?.fullName || 'Unassigned'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="detail-group">
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>LABELS</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                            {(localTask.labels || []).map(label => (
                                <Tag
                                    key={label}
                                    text={label}
                                    color="#7c3aed"
                                    onDelete={isManager ? () => handleDeleteLabel(label) : null}
                                />
                            ))}
                            {(localTask.labels || []).length === 0 && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No labels</span>}
                        </div>
                        {isManager && (
                            <input
                                type="text"
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value)}
                                onKeyDown={handleAddLabel}
                                placeholder="Add label & press Enter"
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    color: 'white'
                                }}
                            />
                        )}
                    </div>

                    <div className="detail-group">
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>ATTACHMENTS</label>
                        <div className="attachments-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                            {(localTask.attachments || []).map(file => (
                                <div
                                    key={file._id}
                                    onClick={() => setPreviewFile({ ...file, taskTitle: localTask.title, uploadedAt: localTask.createdAt })}
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-secondary)', borderRadius: '8px', fontSize: '12px', cursor: 'pointer' }}
                                >
                                    <div style={{ color: 'var(--accent-purple)' }}>{getFileIcon(file.type)}</div>
                                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</span>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button
                                            onClick={(e) => handleDownload(e, file)}
                                            style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                                            title="Download"
                                        >
                                            <FiDownload size={14} />
                                        </button>
                                        {isManager && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDeleteAttachment(file._id); }}
                                                style={{ border: 'none', background: 'none', color: 'var(--error)', cursor: 'pointer', padding: '4px' }}
                                                title="Delete"
                                            >
                                                <FiTrash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileUpload}
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            style={{ padding: '12px', border: '1px dashed var(--border-color)', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', opacity: uploading ? 0.5 : 1 }}
                        >
                            <FiPaperclip style={{ marginBottom: '4px' }} />
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{uploading ? 'Attaching...' : 'Click to attach file'}</div>
                        </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
                            <FiClock size={10} /> Created {new Date(localTask.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                </div>
            </div>
            <FilePreviewModal
                isOpen={!!previewFile}
                onClose={() => setPreviewFile(null)}
                file={previewFile}
            />
        </Modal>
    );
};

export default TaskDetailModal;
