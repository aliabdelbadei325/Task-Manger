import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiSearch, FiFilter, FiUsers, FiPlus } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import CreateTeamModal from '../../features/teams/CreateTeamModal';
import MemberManagementPanel from '../../features/members/MemberManagementPanel';
import { useAuth } from '../../context/AuthContext';
import workspaceService from '../../services/workspaceService';
import toast from 'react-hot-toast';
import './Team.css';

const TeamPage = () => {
    const { user, activeWorkspace } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [editingWorkspace, setEditingWorkspace] = useState(null);
    const [workspaces, setWorkspaces] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('teams');
    const [selectedWorkspaceForMembers, setSelectedWorkspaceForMembers] = useState(null);

    const isManager = user?.role === 'manager' || user?.role === 'admin';

    const fetchWorkspaces = async () => {
        try {
            const response = await workspaceService.getWorkspaces();
            if (response.success) {
                setWorkspaces(response.workspaces);
            }
        } catch (error) {
            console.error('Error fetching workspaces:', error);
            toast.error('Failed to load teams');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkspaces();
    }, []);

    const handleDeleteWorkspace = async (id) => {
        if (!window.confirm('Are you sure you want to delete this team? This action cannot be undone.')) return;

        try {
            const response = await workspaceService.deleteWorkspace(id);
            if (response.success) {
                toast.success('Team deleted successfully');
                fetchWorkspaces();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete team');
        }
    };

    const handleEditWorkspace = (workspace) => {
        setEditingWorkspace(workspace);
        setTeamModalOpen(true);
    };

    const handleManageMembers = (workspace) => {
        setSelectedWorkspaceForMembers(workspace);
        setActiveTab('members');
    };

    const filteredWorkspaces = workspaces.filter(ws =>
        ws.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ws.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const stats = [
        { label: 'Total Teams', value: workspaces.length.toString() },
        { label: 'Own Workspaces', value: workspaces.filter(w => w.owner?._id === user?._id).length.toString() },
        { label: 'Shared with Me', value: workspaces.filter(w => w.owner?._id !== user?._id).length.toString() },
        { label: 'Total Collaborators', value: workspaces.reduce((acc, curr) => acc + curr.members.length, 0).toString() },
    ];

    if (loading) {
        return <div className="loading" style={{ color: 'white', padding: '20px' }}>Loading Team Center...</div>;
    }

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Team Management"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={isManager ? () => setTaskModalOpen(true) : null}
                />

                <div className="team-container">
                    {/* Tabs */}
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginBottom: '24px',
                        borderBottom: '1px solid var(--border-color)',
                        paddingBottom: '0'
                    }}>
                        <button
                            onClick={() => setActiveTab('teams')}
                            style={{
                                padding: '12px 24px',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === 'teams' ? '2px solid var(--accent-purple)' : '2px solid transparent',
                                color: activeTab === 'teams' ? 'var(--text-primary)' : 'var(--text-muted)',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Teams
                        </button>
                        {isManager && (
                            <button
                                onClick={() => {
                                    setActiveTab('members');
                                    if (!selectedWorkspaceForMembers) setSelectedWorkspaceForMembers(activeWorkspace);
                                }}
                                style={{
                                    padding: '12px 24px',
                                    background: 'none',
                                    border: 'none',
                                    borderBottom: activeTab === 'members' ? '2px solid var(--accent-purple)' : '2px solid transparent',
                                    color: activeTab === 'members' ? 'var(--text-primary)' : 'var(--text-muted)',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                Members
                            </button>
                        )}
                    </div>

                    {activeTab === 'teams' ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-6)', gap: '12px' }}>
                                {isManager && (
                                    <Button variant="primary" icon={<FiPlus />} onClick={() => { setEditingWorkspace(null); setTeamModalOpen(true); }}>Create New Team</Button>
                                )}
                            </div>
                            <div className="team-stats-row">
                                {stats.map((stat, i) => (
                                    <div key={i} className="stat-card">
                                        <span className="stat-card-label">{stat.label}</span>
                                        <div className="stat-card-value" style={{ marginTop: '8px' }}>{stat.value}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="team-table-card">
                                <div className="team-table-header">
                                    <div style={{ display: 'flex', gap: '16px' }}>
                                        <div className="header-search" style={{ width: '300px' }}>
                                            <FiSearch className="header-search-icon" size={16} />
                                            <input
                                                type="text"
                                                className="header-search-input"
                                                placeholder="Search teams..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                        <Button variant="ghost" size="sm" icon={<FiFilter />}>Filters</Button>
                                    </div>
                                </div>

                                <table className="team-table">
                                    <thead>
                                        <tr>
                                            <th>Team Name</th>
                                            <th>Description</th>
                                            <th>Owner</th>
                                            <th>Members</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredWorkspaces.map(ws => (
                                            <tr key={ws._id}>
                                                <td>
                                                    <div className="team-member-info">
                                                        <div className="team-member-avatar" style={{ background: 'var(--accent-purple)' }}>
                                                            <FiUsers size={16} />
                                                        </div>
                                                        <span className="team-member-name">{ws.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{ws.description || 'No description'}</span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontSize: '13px' }}>{ws.owner?.fullName || 'You'}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="team-role-badge role-editor">
                                                        {ws.members.length} Members
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        {isManager && (
                                                            <button
                                                                className="header-btn"
                                                                style={{ background: 'none', border: 'none', color: 'var(--info)' }}
                                                                onClick={() => handleManageMembers(ws)}
                                                                title="Manage Members"
                                                            >
                                                                <FiUsers size={14} />
                                                            </button>
                                                        )}
                                                        {(ws.owner?._id === user?._id || user?.role === 'admin') && (
                                                            <>
                                                                <button
                                                                    className="header-btn"
                                                                    style={{ background: 'none', border: 'none', color: 'var(--accent-purple)' }}
                                                                    onClick={() => handleEditWorkspace(ws)}
                                                                    title="Edit Team"
                                                                >
                                                                    <FiEdit2 size={14} />
                                                                </button>
                                                                <button
                                                                    className="header-btn"
                                                                    style={{ background: 'none', border: 'none', color: 'var(--error)' }}
                                                                    onClick={() => handleDeleteWorkspace(ws._id)}
                                                                    title="Delete Team"
                                                                >
                                                                    <FiTrash2 size={14} />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredWorkspaces.length === 0 && (
                                            <tr>
                                                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No teams found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <MemberManagementPanel workspace={selectedWorkspaceForMembers || activeWorkspace} />
                    )}
                </div>
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={() => { }}
            />

            <CreateTeamModal
                isOpen={teamModalOpen}
                workspace={editingWorkspace}
                onClose={() => { setTeamModalOpen(false); setEditingWorkspace(null); }}
                onTeamCreated={() => fetchWorkspaces()}
            />
        </div>
    );
};

export default TeamPage;
