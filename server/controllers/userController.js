import User from '../models/User.js';

// @desc    Get all users (for team/workspace)
// @route   GET /api/users
// @access  Private
export const getUsers = async (req, res, next) => {
    try {
        const { search, workspaceId } = req.query;

        let query = {};

        if (search) {
            query.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // If workspace filter, get users from that workspace
        if (workspaceId) {
            query.workspaces = workspaceId;
        }

        const users = await User.find(query)
            .select('fullName email avatar')
            .limit(20);

        res.json({
            success: true,
            users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
export const getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('fullName email avatar createdAt');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
};
