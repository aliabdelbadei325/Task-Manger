import Notification from '../models/Notification.js';
import Workspace from '../models/Workspace.js';

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('sender', 'fullName email');

        res.json({
            success: true,
            notifications
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { read: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.json({
            success: true,
            notification
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
export const markAllAsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            { user: req.user._id, read: false },
            { read: true }
        );

        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Send notification (Manager/Admin only)
// @route   POST /api/notifications/send
// @access  Private (Manager/Admin)
export const sendNotification = async (req, res, next) => {
    try {
        const { workspaceId, recipients, title, message, type } = req.body;

        // Check if user is manager or admin
        if (!['manager', 'admin'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Only managers can send notifications'
            });
        }

        // Verify workspace exists and user has access
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: 'Workspace not found'
            });
        }

        // Get recipient user IDs
        let recipientIds = [];
        if (recipients === 'all') {
            // Send to all workspace members
            recipientIds = workspace.members.map(m => m.user);
        } else if (Array.isArray(recipients)) {
            // Send to specific users
            recipientIds = recipients;
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid recipients'
            });
        }

        // Create notifications for each recipient
        const notifications = await Notification.insertMany(
            recipientIds.map(userId => ({
                user: userId,
                workspace: workspaceId,
                sender: req.user._id,
                title,
                message,
                type: type || 'announcement',
                read: false
            }))
        );

        res.json({
            success: true,
            message: `Notification sent to ${notifications.length} member(s)`,
            count: notifications.length
        });
    } catch (error) {
        next(error);
    }
};
