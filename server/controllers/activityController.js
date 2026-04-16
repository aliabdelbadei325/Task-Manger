import Activity from '../models/Activity.js';

export const logActivity = async ({ user, action, targetType, targetId, targetName, workspace, details }) => {
    try {
        await Activity.create({
            user,
            action,
            targetType,
            targetId,
            targetName,
            workspace,
            details
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
};

export const getActivities = async (req, res, next) => {
    try {
        const { workspaceId } = req.query;
        let query = {};

        if (workspaceId) {
            query.workspace = workspaceId;
        } else if (req.user.workspaces?.length > 0) {
            query.workspace = { $in: req.user.workspaces };
        }

        const activities = await Activity.find(query)
            .populate('user', 'fullName')
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            success: true,
            activities
        });
    } catch (error) {
        next(error);
    }
};
