import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiShield, FiTrash2, FiEdit2, FiCheckCircle, FiClock, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal/Modal';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import workspaceService from '../../services/workspaceService';
import taskService from '../../services/taskService';
import toast from 'react-hot-toast';

const MemberManagementPanel = ({ workspace }) => {
    const { user } = useAuth();
    const [members, setMembers] = useState([]);
    const [memberStats, setMemberStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [addMemberModal, setAddMemberModal] = useState(false);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [selectedRole, setSelectedRole] = useState('member');

    const canManage = workspace?.owner?._id === user?._id || user?.role === 'admin' || user?.role === 'manager';

    useEffect(() => {
        if (workspace?._id) {
            fetchMembers();
            fetchAvailableUsers();
        }
    }, [workspace]);

    const fetchMembers = async () => {
        try {
            const response = await userService.getUsers({ workspaceId: workspace._id });
            if (response.success) {
                setMembers(response.users);
                // Fetch stats for each member
                fetchMemberStats(response.users);
            }
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMemberStats = async (membersList) => {
        try {
            const statsPromises = membersList.map(async (member) => {
                const tasksRes = await taskService.getTasks({
                    workspaceId: workspace._id,
                    assignee: member._id
                });

                if (tasksRes.success) {
                    const tasks = tasksRes.tasks || [];
                    return {
                        userId: member._id,
                        totalTasks: tasks.length,
                        completedTasks: tasks.filter(t => t.status === 'done').length,
                        activeTasks: tasks.filter(t => t.status === 'in-progress').length
                    };
                }
                return { userId: member._id, totalTasks: 0, completedTasks: 0, activeTasks: 0 };
            });

            const stats = await Promise.all(statsPromises);
            const statsMap = {};
            stats.forEach(stat => {
                statsMap[stat.userId] = stat;
            });
            setMemberStats(statsMap);
        } catch (error) {
            console.error('Error fetching member stats:', error);
        }
    };

    const fetchAvailableUsers = async () => {
        try {
            const response = await userService.getUsers({});
            if (response.success) {
                // Filter out users who are already members
                const currentMemberIds = workspace?.members?.map(m => {
                    // Handle both populated (m.user._id) and unpopulated (m.user) cases
                    return typeof m.user === 'object' ? m.user._id : m.user;
                }) || [];

                const available = response.users.filter(u => !currentMemberIds.includes(u._id));
                setAvailableUsers(available);
            }
        } catch (error) {
            console.error('Error fetching available users:', error);
        }
    };

    const handleAddMember = async () => {
        if (!selectedUserId) {
            toast.error('Please select a user');
            return;
        }

        try {
            const selectedUser = availableUsers.find(u => u._id === selectedUserId);
            const response = await workspaceService.addMember(workspace._id, {
                email: selectedUser.email,
                role: selectedRole
            });

            if (response.success) {
                toast.success('Member added successfully');
                setAddMemberModal(false);
                setSelectedUserId('');
                fetchMembers();
                fetchAvailableUsers();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (memberId) => {
        if (!window.confirm('Are you sure you want to remove this member?')) return;

        try {
            const response = await workspaceService.removeMember(workspace._id, memberId);
            if (response.success) {
                toast.success('Member removed successfully');
                fetchMembers();
                fetchAvailableUsers();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to remove member');
        }
    };

    const handleChangeRole = async (memberId, newRole) => {
        try {
            const response = await workspaceService.updateMemberRole(workspace._id, memberId, newRole);
            if (response.success) {
                toast.success(`Role updated to ${newRole}`);
                fetchMembers();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update role');
        }
    };

    const getMemberRole = (member) => {
        const memberData = workspace.members?.find(m =>
            (m.user._id || m.user) === member._id
        );
        return memberData?.role || 'member';
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading members...</div>;
    }

    return (
        <div style={{ padding: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>Team Members</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Manage members and their roles in {workspace?.name}
                    </p>
                </div>
                {canManage && (
                    <Button icon={<FiUser />} onClick={() => setAddMemberModal(true)}>
                        Add Member
                    </Button>
                )}
            </div>

            {/* Members Table */}
            <div style={{
                background: 'var(--bg-card)',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                overflow: 'hidden'
            }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600 }}>Member</th>
                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600 }}>Email</th>
                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600 }}>Role</th>
                            <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>Total Tasks</th>
                            <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>Completed</th>
                            <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>Active</th>
                            {canManage && <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600 }}>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {members.map((member) => {
                            const memberRole = getMemberRole(member);
                            const stats = memberStats[member._id] || { totalTasks: 0, completedTasks: 0, activeTasks: 0 };
                            const completionRate = stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;

                            return (
                                <tr key={member._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '50%',
                                                background: 'var(--accent-purple)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '14px',
                                                fontWeight: 600,
                                                color: 'white'
                                            }}>
                                                {member.fullName?.split(' ').map(n => n[0]).join('') || '?'}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 500, fontSize: '14px' }}>{member.fullName}</div>
                                                {memberRole === 'owner' && (
                                                    <div style={{ fontSize: '11px', color: 'var(--accent-purple)', marginTop: '2px' }}>
                                                        Team Owner
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                        {member.email}
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 500,
                                            background: memberRole === 'owner' ? 'rgba(124, 58, 237, 0.1)' :
                                                memberRole === 'admin' ? 'rgba(59, 130, 246, 0.1)' :
                                                    'rgba(100, 100, 100, 0.1)',
                                            color: memberRole === 'owner' ? 'var(--accent-purple)' :
                                                memberRole === 'admin' ? 'var(--info)' :
                                                    'var(--text-muted)'
                                        }}>
                                            {memberRole.charAt(0).toUpperCase() + memberRole.slice(1)}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: 600 }}>
                                        {stats.totalTasks}
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <FiCheckCircle size={14} color="var(--success)" />
                                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--success)' }}>
                                                {stats.completedTasks}
                                            </span>
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                ({completionRate}%)
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <FiClock size={14} color="var(--accent-purple)" />
                                            <span style={{ fontSize: '14px', fontWeight: 600 }}>
                                                {stats.activeTasks}
                                            </span>
                                        </div>
                                    </td>
                                    {canManage && (
                                        <td style={{ padding: '16px' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                {memberRole !== 'owner' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleChangeRole(
                                                                member._id,
                                                                memberRole === 'admin' ? 'member' : 'admin'
                                                            )}
                                                            style={{
                                                                background: 'none',
                                                                border: 'none',
                                                                padding: '6px',
                                                                cursor: 'pointer',
                                                                color: 'var(--info)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                                fontSize: '11px'
                                                            }}
                                                            title={memberRole === 'admin' ? 'Demote to Member' : 'Promote to Admin'}
                                                        >
                                                            {memberRole === 'admin' ? <FiArrowDown size={14} /> : <FiArrowUp size={14} />}
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveMember(member._id)}
                                                            style={{
                                                                background: 'none',
                                                                border: 'none',
                                                                padding: '6px',
                                                                cursor: 'pointer',
                                                                color: 'var(--error)'
                                                            }}
                                                            title="Remove member"
                                                        >
                                                            <FiTrash2 size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {members.length === 0 && (
                    <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <FiUser size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                        <p>No members in this workspace yet.</p>
                    </div>
                )}
            </div>

            {/* Add Member Modal */}
            <Modal isOpen={addMemberModal} onClose={() => setAddMemberModal(false)} size="small">
                <div style={{ padding: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Add Member</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
                        Add a new member to {workspace?.name}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                                Select User
                            </label>
                            <select
                                value={selectedUserId}
                                onChange={(e) => setSelectedUserId(e.target.value)}
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'var(--text-primary)',
                                    fontSize: '14px'
                                }}
                            >
                                <option value="" disabled>Choose a user...</option>
                                {availableUsers.map(user => (
                                    <option key={user._id} value={user._id}>
                                        {user.fullName} ({user.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                                Role
                            </label>
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                style={{
                                    width: '100%',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    color: 'var(--text-primary)',
                                    fontSize: '14px'
                                }}
                            >
                                <option value="member">Member</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                            <Button onClick={handleAddMember} style={{ flex: 1 }}>Add Member</Button>
                            <Button variant="ghost" onClick={() => setAddMemberModal(false)}>Cancel</Button>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default MemberManagementPanel;
