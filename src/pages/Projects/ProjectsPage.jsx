import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiMoreVertical, FiFolder, FiCheckCircle, FiClock } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateProjectModal from '../../features/projects/CreateProjectModal';
import ProjectDetailModal from '../../features/projects/ProjectDetailModal';
import projectService from '../../services/projectService';
import { useAuth } from '../../context/AuthContext';
import './Projects.css';

const ProjectsPage = () => {
    const { user, activeWorkspace } = useAuth();
    const isManager = user?.role === 'manager' || user?.role === 'admin';
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [projectModalOpen, setProjectModalOpen] = useState(false);
    const [projectDetailOpen, setProjectDetailOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();

    const fetchProjects = async () => {
        if (!activeWorkspace?._id) return;
        setLoading(true);
        try {
            const response = await projectService.getProjects(activeWorkspace._id);
            if (response.success) {
                setProjects(response.projects);
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, [activeWorkspace?._id]);

    // Handle deep-linking to project details via query param projectId
    useEffect(() => {
        const projectId = searchParams.get('projectId');
        if (projectId && !loading) {
            const projectToOpen = projects.find(p => p._id === projectId);
            if (projectToOpen) {
                setSelectedProject(projectToOpen);
                setProjectDetailOpen(true);
            }
        }
    }, [searchParams, projects, loading]);

    const handleProjectClick = (project) => {
        setSelectedProject(project);
        setProjectDetailOpen(true);
    };

    if (loading) {
        return <div className="loading" style={{ color: 'white', padding: '20px' }}>Loading Projects...</div>;
    }

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Projects"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={isManager ? () => setProjectModalOpen(true) : null}
                />

                <div className="projects-page">
                    <div className="tasks-header">
                        <div className="tasks-filters">
                            <Button variant="ghost" size="sm">Active</Button>
                            <Button variant="ghost" size="sm">Archived</Button>
                        </div>
                        {isManager && (
                            <Button
                                variant="primary"
                                size="sm"
                                icon={<FiPlus />}
                                onClick={() => setProjectModalOpen(true)}
                            >
                                Create Project
                            </Button>
                        )}
                    </div>

                    <div className="projects-grid">
                        {projects.map(project => (
                            <div
                                key={project._id}
                                className="project-card"
                                onClick={() => handleProjectClick(project)}
                                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(124, 58, 237, 0.15)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div className="project-card-header">
                                    <div className="project-icon-box" style={{ background: project.color || 'var(--accent-purple)' }}>
                                        <FiFolder />
                                    </div>
                                    <button
                                        className="header-btn"
                                        style={{ background: 'none', border: 'none' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleProjectClick(project);
                                        }}
                                    >
                                        <FiMoreVertical />
                                    </button>
                                </div>

                                <div className="project-info">
                                    <h3>{project.name}</h3>
                                    <p>{project.description || 'No description provided.'}</p>
                                </div>

                                <div className="project-progress-section">
                                    <div className="progress-info">
                                        <span>Progress</span>
                                        <span>{project.progress || 0}%</span>
                                    </div>
                                    <div className="progress-bar-container">
                                        <div
                                            className="progress-bar-fill"
                                            style={{ width: `${project.progress || 0}%`, background: project.color || 'var(--accent-purple)' }}
                                        />
                                    </div>
                                </div>

                                <div className="project-card-footer">
                                    <div className="project-members">
                                        {project.members?.slice(0, 3).map((member, i) => (
                                            <div key={i} className="member-avatar" title={member.user?.fullName}>
                                                {member.user?.fullName ? member.user.fullName.split(' ').map(n => n[0]).join('') : '?'}
                                            </div>
                                        ))}
                                        {project.members?.length > 3 && (
                                            <div className="member-avatar more-members">
                                                +{project.members.length - 3}
                                            </div>
                                        )}
                                        {(!project.members || project.members.length === 0) && (
                                            <div className="member-avatar" title="No members">?</div>
                                        )}
                                    </div>

                                    <div className="project-meta">
                                        <div className="project-meta-item">
                                            <FiCheckCircle size={14} />
                                            {project.taskCount || 0}
                                        </div>
                                        <div className="project-meta-item">
                                            <FiClock size={14} />
                                            {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {projects.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', gridColumn: '1/-1' }}>No projects found. Create your first project!</p>}
                    </div>
                </div>
            </main>

            <CreateProjectModal
                isOpen={projectModalOpen}
                onClose={() => setProjectModalOpen(false)}
                onProjectCreated={fetchProjects}
            />

            <ProjectDetailModal
                isOpen={projectDetailOpen}
                onClose={() => setProjectDetailOpen(false)}
                project={selectedProject}
                onProjectUpdated={fetchProjects}
            />
        </div>
    );
};

export default ProjectsPage;
