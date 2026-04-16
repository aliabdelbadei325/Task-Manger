import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { getActivities } from './activityController.js';

export { getActivities };

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
    try {
        const { workspaceId } = req.query;
        const isAdminOrManager = ['admin', 'manager'].includes(req.user.role);

        // Base query for tasks
        let taskQuery = {};

        if (workspaceId) {
            taskQuery.workspace = workspaceId;
        } else if (req.user.workspaces && req.user.workspaces.length > 0) {
            taskQuery.workspace = req.user.workspaces[0]; // Default to first workspace
        }

        // If regular user, only show THEIR tasks
        if (!isAdminOrManager) {
            taskQuery.assignee = req.user._id;
        }

        // Find total completed tasks
        const completedTasks = await Task.countDocuments({ ...taskQuery, status: 'done' });

        // Find in progress tasks
        const inProgressTasks = await Task.countDocuments({ ...taskQuery, status: 'in-progress' });

        // Tasks due today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dueToday = await Task.countDocuments({
            ...taskQuery,
            dueDate: { $gte: today, $lt: tomorrow },
            status: { $ne: 'done' }
        });

        // Priority distribution
        const priorities = ['low', 'medium', 'high', 'urgent'];
        const priorityDistribution = await Promise.all(priorities.map(async (p) => ({
            label: p.charAt(0).toUpperCase() + p.slice(1),
            value: await Task.countDocuments({ ...taskQuery, priority: p })
        })));

        // Last 7 days productivity
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            return d;
        }).reverse();

        const productivityData = await Promise.all(last7Days.map(async (date) => {
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);

            const count = await Task.countDocuments({
                ...taskQuery,
                status: 'done',
                updatedAt: { $gte: date, $lt: nextDay }
            });

            return {
                label: date.toLocaleDateString('en-US', { weekday: 'short' }),
                value: count
            };
        }));

        // Total team members
        let teamMembers = 1;
        if (isAdminOrManager && taskQuery.workspace) {
            const Workspace = (await import('../models/Workspace.js')).default;
            const ws = await Workspace.findById(taskQuery.workspace);
            teamMembers = ws ? ws.members.length : 1;
        }

        // Calculate trends
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const twoWeeksAgo = new Date();
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

        const currentWeekCompleted = await Task.countDocuments({
            ...taskQuery,
            status: 'done',
            updatedAt: { $gte: oneWeekAgo }
        });

        const lastWeekCompleted = await Task.countDocuments({
            ...taskQuery,
            status: 'done',
            updatedAt: { $gte: twoWeeksAgo, $lt: oneWeekAgo }
        });

        const currentWeekInProgress = await Task.countDocuments({
            ...taskQuery,
            status: 'in-progress',
            createdAt: { $gte: oneWeekAgo }
        });

        const lastWeekInProgress = await Task.countDocuments({
            ...taskQuery,
            status: 'in-progress',
            createdAt: { $gte: twoWeeksAgo, $lt: oneWeekAgo }
        });

        const completionTrend = lastWeekCompleted === 0
            ? (currentWeekCompleted > 0 ? 100 : 0)
            : Math.round(((currentWeekCompleted - lastWeekCompleted) / lastWeekCompleted) * 100);

        const inProgressTrend = lastWeekInProgress === 0
            ? (currentWeekInProgress > 0 ? 100 : 0)
            : Math.round(((currentWeekInProgress - lastWeekInProgress) / lastWeekInProgress) * 100);

        res.json({
            success: true,
            stats: {
                completedTasks,
                inProgressTasks,
                dueToday,
                teamMembers,
                priorityDistribution,
                productivityData,
                completionTrend,
                inProgressTrend
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get dashboard recent tasks
// @route   GET /api/dashboard/recent-tasks
// @access  Private
export const getRecentTasks = async (req, res, next) => {
    try {
        const { workspaceId } = req.query;
        const isAdminOrManager = ['admin', 'manager'].includes(req.user.role);

        let query = {};
        if (workspaceId) {
            query.workspace = workspaceId;
        } else if (req.user.workspaces?.length > 0) {
            query.workspace = req.user.workspaces[0];
        }

        if (!isAdminOrManager) {
            query.assignee = req.user._id;
        }

        const tasks = await Task.find(query)
            .populate('project', 'name color')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            tasks
        });
    } catch (error) {
        next(error);
    }
};
// @desc    Get project progress for user
// @route   GET /api/dashboard/project-progress
// @access  Private
export const getProjectProgress = async (req, res, next) => {
    try {
        const isAdminOrManager = ['admin', 'manager'].includes(req.user.role);

        let projectQuery = { isArchived: false };
        if (!isAdminOrManager) {
            projectQuery.$or = [
                { createdBy: req.user._id },
                { 'members.user': req.user._id }
            ];
        } else if (req.user.workspaces?.length > 0) {
            // Managers see all projects in their workspace
            projectQuery.workspace = req.user.workspaces[0];
        }

        const projects = await Project.find(projectQuery).limit(10);

        const projectProgress = await Promise.all(projects.map(async (project) => {
            const totalTasks = await Task.countDocuments({ project: project._id });
            const completedTasks = await Task.countDocuments({ project: project._id, status: 'done' });

            return {
                _id: project._id,
                name: project.name,
                color: project.color,
                progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
                totalTasks,
                completedTasks
            };
        }));

        res.json({
            success: true,
            projects: projectProgress
        });
    } catch (error) {
        next(error);
    }
};
