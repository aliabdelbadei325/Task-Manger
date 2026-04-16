import Task from '../models/Task.js';

// @desc    Get user's personal stats
// @route   GET /api/dashboard/my-stats
// @access  Private (User)
export const getMyStats = async (req, res, next) => {
    try {
        const { workspaceId } = req.query;

        // Base query - always filter by current user
        let taskQuery = { assignee: req.user._id };

        if (workspaceId) {
            taskQuery.workspace = workspaceId;
        } else if (req.user.workspaces && req.user.workspaces.length > 0) {
            taskQuery.workspace = req.user.workspaces[0];
        }

        // My completed tasks
        const myCompletedTasks = await Task.countDocuments({ ...taskQuery, status: 'done' });

        // My in progress tasks
        const myInProgressTasks = await Task.countDocuments({ ...taskQuery, status: 'in-progress' });

        // My tasks due today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const myDueToday = await Task.countDocuments({
            ...taskQuery,
            dueDate: { $gte: today, $lt: tomorrow },
            status: { $ne: 'done' }
        });

        // My overdue tasks
        const myOverdue = await Task.countDocuments({
            ...taskQuery,
            dueDate: { $lt: today },
            status: { $ne: 'done' }
        });

        // My total tasks
        const myTotalTasks = await Task.countDocuments(taskQuery);

        // Last 7 days my productivity
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            return d;
        }).reverse();

        const myProductivityData = await Promise.all(last7Days.map(async (date) => {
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

        // Calculate trends (comparing this week vs last week)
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

        const completionTrend = lastWeekCompleted === 0
            ? (currentWeekCompleted > 0 ? 100 : 0)
            : Math.round(((currentWeekCompleted - lastWeekCompleted) / lastWeekCompleted) * 100);

        // My project count (projects where I am a member or creator)
        const Project = (await import('../models/Project.js')).default;
        const myProjectsCount = await Project.countDocuments({
            $or: [
                { createdBy: req.user._id },
                { 'members.user': req.user._id }
            ]
        });

        res.json({
            success: true,
            stats: {
                myCompletedTasks,
                myInProgressTasks,
                myDueToday,
                myOverdue,
                myTotalTasks,
                myProjectsCount,
                myProductivityData,
                completionTrend
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's assigned tasks
// @route   GET /api/tasks/me
// @access  Private (User)
export const getMyTasks = async (req, res, next) => {
    try {
        const { workspaceId, status, limit = 20 } = req.query;

        let taskQuery = { assignee: req.user._id };

        if (workspaceId) {
            taskQuery.workspace = workspaceId;
        }

        if (status) {
            taskQuery.status = status;
        }

        const myTasks = await Task.find(taskQuery)
            .populate('project', 'name color')
            .populate('assignee', 'fullName email')
            .sort({ dueDate: 1, createdAt: -1 })
            .limit(parseInt(limit));

        res.json({
            success: true,
            tasks: myTasks
        });
    } catch (error) {
        next(error);
    }
};
