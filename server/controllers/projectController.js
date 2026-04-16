import Project from '../models/Project.js';
import Task from '../models/Task.js';

// @desc    Get all projects for a workspace
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res, next) => {
    try {
        const { workspaceId } = req.query;

        const projects = await Project.find({ workspace: workspaceId, isArchived: false })
            .populate('createdBy', 'fullName email')
            .populate('members.user', 'fullName email avatar')
            .populate('taskCount');

        res.json({
            success: true,
            count: projects.length,
            projects
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
export const getProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('createdBy', 'fullName email')
            .populate('members.user', 'fullName email avatar');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Get task statistics
        const taskStats = await Task.aggregate([
            { $match: { project: project._id } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            project,
            taskStats
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res, next) => {
    try {
        const { name, description, color, icon, workspaceId } = req.body;

        const project = await Project.create({
            name,
            description,
            color,
            icon,
            workspace: workspaceId,
            createdBy: req.user._id,
            members: [{
                user: req.user._id,
                role: 'admin'
            }]
        });

        const populatedProject = await Project.findById(project._id)
            .populate('createdBy', 'fullName email')
            .populate('members.user', 'fullName email avatar');

        res.status(201).json({
            success: true,
            project: populatedProject
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res, next) => {
    try {
        const allowedUpdates = ['name', 'description', 'color', 'icon'];
        const updates = {};

        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        )
            .populate('createdBy', 'fullName email')
            .populate('members.user', 'fullName email avatar');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        res.json({
            success: true,
            project
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Remove project reference from tasks or delete tasks
        await Task.updateMany(
            { project: project._id },
            { $set: { project: null } }
        );

        await project.deleteOne();

        res.json({
            success: true,
            message: 'Project deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
export const addMember = async (req, res, next) => {
    try {
        const { userId, role = 'member' } = req.body;

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is already a member
        const existingMember = project.members.find(
            m => m.user.toString() === userId
        );
        if (existingMember) {
            return res.status(400).json({ message: 'User is already a member' });
        }

        project.members.push({ user: userId, role });
        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate('members.user', 'fullName email avatar');

        res.json({
            success: true,
            project: updatedProject
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
export const removeMember = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        project.members = project.members.filter(
            m => m.user.toString() !== req.params.userId
        );
        await project.save();

        res.json({
            success: true,
            message: 'Member removed successfully'
        });
    } catch (error) {
        next(error);
    }
};
