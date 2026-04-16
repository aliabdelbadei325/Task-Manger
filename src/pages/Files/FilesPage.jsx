import { useState, useEffect, useRef } from 'react';
import { FiFile, FiImage, FiFileText, FiDownload, FiUpload, FiSearch, FiMoreVertical, FiTrash2, FiPlus } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import FilePreviewModal from '../../components/common/Modal/FilePreviewModal';
import taskService from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Files.css';

const FilesPage = () => {
    const { activeWorkspace } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [files, setFiles] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [previewFile, setPreviewFile] = useState(null);
    const fileInputRef = useRef(null);

    const getIcon = (type, name) => {
        const ext = name?.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'svg', 'gif'].includes(ext)) return FiImage;
        if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return FiFileText;
        return FiFile;
    };

    const fetchFiles = async () => {
        if (!activeWorkspace?._id) return;
        setLoading(true);
        try {
            const response = await taskService.getFiles(activeWorkspace._id);
            if (response.success) {
                setFiles(response.files);
            }
        } catch (error) {
            console.error('Error fetching files:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [activeWorkspace?._id]);

    const filteredFiles = files.filter(file =>
        file.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.taskTitle?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleGeneralUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !activeWorkspace?._id) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('workspaceId', activeWorkspace._id);

            const response = await taskService.uploadGeneralFile(formData);
            if (response.success) {
                toast.success('File uploaded to workspace');
                fetchFiles();
            }
        } catch (error) {
            toast.error('Failed to upload file');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (file) => {
        if (!window.confirm('Are you sure you want to delete this file?')) return;

        try {
            let response;
            if (file.taskId) {
                // Task attachment
                response = await taskService.deleteAttachment(file.taskId, file._id);
            } else {
                // General file
                response = await taskService.deleteGeneralFile(file._id);
            }

            if (response.success) {
                setFiles(files.filter(f => f._id !== file._id));
                toast.success('File deleted');
            }
        } catch (error) {
            toast.error('Failed to delete file');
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

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="File Storage"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => setTaskModalOpen(true)}
                />

                <div className="analytics-container">
                    <div className="tasks-header">
                        <div className="header-search" style={{ width: '350px' }}>
                            <FiSearch className="header-search-icon" size={16} />
                            <input
                                type="text"
                                className="header-search-input"
                                placeholder="Search all workspace files..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                onChange={handleGeneralUpload}
                            />
                            <Button
                                variant="ghost"
                                size="sm"
                                icon={<FiPlus />}
                                onClick={() => setTaskModalOpen(true)}
                            >
                                New Task Upload
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                icon={<FiUpload />}
                                onClick={() => fileInputRef.current?.click()}
                                loading={uploading}
                            >
                                General Upload
                            </Button>
                        </div>
                    </div>

                    {!activeWorkspace ? (
                        <div className="empty-state" style={{ textAlign: 'center', padding: '100px 0' }}>
                            <FiFile size={48} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
                            <h3>Select a workspace to view files</h3>
                        </div>
                    ) : (
                        <div className="files-grid">
                            {filteredFiles.map((file) => {
                                const Icon = getIcon(file.type, file.name);
                                return (
                                    <div key={file._id} className="file-card" onClick={() => setPreviewFile(file)}>
                                        <div className="file-icon-box">
                                            {getIcon(file.type, file.name) === FiImage && file.url !== '#' ? (
                                                <img
                                                    src={file.url}
                                                    alt=""
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                                                />
                                            ) : (
                                                <Icon />
                                            )}
                                        </div>
                                        <div className="file-info-text">
                                            <span className="file-name" title={file.name}>{file.name}</span>
                                            <div className="file-details-meta">
                                                <span title={file.taskTitle} style={{ color: file.taskId ? 'var(--text-muted)' : 'var(--accent-purple)' }}>
                                                    {file.taskTitle}
                                                </span>
                                                <span>•</span>
                                                <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="file-actions" style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: '4px' }}>
                                            <button
                                                onClick={(e) => handleDownload(e, file)}
                                                className="header-btn"
                                                style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                title="Download"
                                            >
                                                <FiDownload size={14} />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(file); }}
                                                className="header-btn"
                                                style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--error)' }}
                                                title="Delete"
                                            >
                                                <FiTrash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            {filteredFiles.length === 0 && !loading && (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', gridColumn: '1/-1', padding: '40px' }}>No files found in this workspace.</p>
                            )}
                        </div>
                    )}
                </div>
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={fetchFiles}
            />
            <FilePreviewModal
                isOpen={!!previewFile}
                onClose={() => setPreviewFile(null)}
                file={previewFile}
            />
        </div>
    );
};

export default FilesPage;
