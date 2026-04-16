import React from 'react';
import { FiDownload, FiX, FiFile, FiExternalLink } from 'react-icons/fi';
import Modal from './Modal';
import Button from '../Button/Button';

const FilePreviewModal = ({ isOpen, onClose, file }) => {
    if (!file) return null;

    const extension = file.name?.split('.').pop().toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'svg', 'gif'].includes(extension);
    const isPDF = extension === 'pdf';

    const handleDownload = async () => {
        try {
            // Ensure we use the correct URL
            const fileUrl = file.url.startsWith('http') ? file.url : `${window.location.protocol}//${window.location.host}${file.url}`;
            const response = await fetch(fileUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            // Fallback to direct link if fetch fails (e.g. CORS)
            const a = document.createElement('a');
            a.href = file.url;
            a.download = file.name;
            a.target = "_blank";
            a.click();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={file.name} size="lg">
            <div className="file-preview-content" style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', padding: '10px' }}>
                <div className="preview-container" style={{
                    width: '100%',
                    minHeight: isPDF ? '500px' : '300px',
                    maxHeight: '70vh',
                    background: 'var(--bg-secondary)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    border: '1px solid var(--border-color)'
                }}>
                    {isImage ? (
                        <img
                            src={file.url}
                            alt={file.name}
                            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
                        />
                    ) : isPDF ? (
                        <iframe
                            src={`${file.url}#toolbar=0`}
                            title={file.name}
                            style={{ width: '100%', height: '500px', border: 'none' }}
                        />
                    ) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            <FiFile size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />
                            <p>No preview available for this file type.</p>
                        </div>
                    )}
                </div>

                <div className="preview-actions" style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'center' }}>
                    <Button
                        variant="primary"
                        icon={<FiDownload />}
                        onClick={handleDownload}
                    >
                        Download Original
                    </Button>
                    <a href={file.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" icon={<FiExternalLink />}>
                            Open in New Tab
                        </Button>
                    </a>
                </div>

                <div className="file-preview-meta" style={{ width: '100%', padding: '15px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', fontSize: '13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>File Name:</span>
                        <span style={{ fontWeight: 600 }}>{file.name}</span>
                    </div>
                    {file.taskTitle && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Associated Task:</span>
                            <span style={{ color: 'var(--accent-purple)' }}>{file.taskTitle}</span>
                        </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Uploaded At:</span>
                        <span>{new Date(file.uploadedAt).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default FilePreviewModal;
