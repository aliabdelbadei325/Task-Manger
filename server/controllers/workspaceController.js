import Workspace from '../models/Workspace.js';
import User from '../models/User.js';

// @desc    Create new workspace
// @route   POST /api/workspaces
// @access  Private (Manager/Admin)
export const createWorkspace = async (req, res, next) => {
    try {
        const { name, description, members = [] } = req.body;

        // Create initial members list starting with the owner
        const workspaceMembers = [{
            user: req.user._id,
            role: 'owner'
        }];

        // Add other members if provided
        if (Array.isArray(members)) {
            members.forEach(memberId => {
                if (memberId !== req.user._id.toString()) {
                    workspaceMembers.push({
                        user: memberId,
                        role: 'member'
                    });
                }
            });
        }

        const workspace = await Workspace.create({
            name,
            description,
            owner: req.user._id,
            members: workspaceMembers
        });

        // Add workspace to all members' workspaces array
        const allMemberIds = workspaceMembers.map(m => m.user);
        await User.updateMany(
            { _id: { $in: allMemberIds } },
            { $push: { workspaces: workspace._id } }
        );

        res.status(201).json({
            success: true,
            workspace
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's workspaces
// @route   GET /api/workspaces
// @access  Private
export const getMyWorkspaces = async (req, res, next) => {
    try {
        const query = req.user.role === 'admin' ? {} : { 'members.user': req.user._id };
        const workspaces = await Workspace.find(query)
            .populate('owner', 'fullName email')
            .populate('projectCount');

        res.json({
            success: true,
            count: workspaces.length,
            workspaces
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add member to workspace
// @route   POST /api/workspaces/:id/members
// @access  Private (Owner/Admin)
export const addWorkspaceMember = async (req, res, next) => {
    try {
        const { email, role = 'member' } = req.body;
        const workspace = await Workspace.findById(req.params.id);

        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check ownership/admin
        if (workspace.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to add members to this workspace' });
        }

        const userToAdd = await User.findOne({ email });
        if (!userToAdd) {
            return res.status(404).json({ message: 'User not found with this email' });
        }

        // Check if already a member
        const isMember = workspace.members.find(m => m.user.toString() === userToAdd._id.toString());
        if (isMember) {
            return res.status(400).json({ message: 'User is already a member of this workspace' });
        }

        workspace.members.push({ user: userToAdd._id, role });
        await workspace.save();

        // Add workspace to user
        userToAdd.workspaces.push(workspace._id);
        await userToAdd.save();

        res.json({
            success: true,
            message: 'Member added successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove member from workspace
// @route   DELETE /api/workspaces/:id/members/:memberId
// @access  Private (Owner/Admin)
export const removeWorkspaceMember = async (req, res, next) => {
    try {
        const { id: workspaceId, memberId } = req.params;
        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check ownership
        if (workspace.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Can't remove owner
        if (workspace.owner.toString() === memberId) {
            return res.status(400).json({ message: 'Cannot remove workspace owner' });
        }

        // Remove member from workspace
        workspace.members = workspace.members.filter(m => m.user.toString() !== memberId);
        await workspace.save();

        // Remove workspace from user
        await User.findByIdAndUpdate(memberId, {
            $pull: { workspaces: workspaceId }
        });

        res.json({
            success: true,
            message: 'Member removed successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update member role
// @route   PATCH /api/workspaces/:id/members/:memberId
// @access  Private (Owner/Admin)
export const updateMemberRole = async (req, res, next) => {
    try {
        const { id: workspaceId, memberId } = req.params;
        const { role } = req.body;
        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check ownership
        if (workspace.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Can't change owner role
        if (workspace.owner.toString() === memberId) {
            return res.status(400).json({ message: 'Cannot change owner role' });
        }

        // Update member role
        const member = workspace.members.find(m => m.user.toString() === memberId);
        if (!member) {
            return res.status(404).json({ message: 'Member not found in workspace' });
        }

        member.role = role;
        await workspace.save();

        res.json({
            success: true,
            message: 'Member role updated successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update workspace
// @route   PUT /api/workspaces/:id
// @access  Private (Owner/Admin)
export const updateWorkspace = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const workspace = await Workspace.findById(req.params.id);

        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check ownership
        if (workspace.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update this workspace' });
        }

        workspace.name = name || workspace.name;
        workspace.description = description || workspace.description;
        await workspace.save();

        res.json({
            success: true,
            workspace
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete workspace
// @route   DELETE /api/workspaces/:id
// @access  Private (Owner/Admin)
export const deleteWorkspace = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id);

        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check ownership
        if (workspace.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this workspace' });
        }

        // Remove workspace reference from all members
        const memberIds = workspace.members.map(m => m.user);
        await User.updateMany(
            { _id: { $in: memberIds } },
            { $pull: { workspaces: workspace._id } }
        );

        await workspace.deleteOne();

        res.json({
            success: true,
            message: 'Workspace deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
