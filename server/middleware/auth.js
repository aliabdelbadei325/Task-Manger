import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const auth = async (req, res, next) => {
    try {
        // Get token from header or cookie
        let token = req.cookies?.token;

        if (!token && req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                message: 'Access denied. No token provided.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from database
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: 'User not found.'
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token.' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired.' });
        }
        next(error);
    }
};

// Optional auth - doesn't fail if no token
export const optionalAuth = async (req, res, next) => {
    try {
        let token = req.cookies?.token;

        if (!token && req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            if (user) {
                req.user = user;
            }
        }

        next();
    } catch (error) {
        // Continue without user
        next();
    }
};

// Check workspace access
export const checkWorkspaceAccess = (roles = []) => {
    return async (req, res, next) => {
        try {
            const { workspaceId } = req.params;
            const userId = req.user._id;

            const Workspace = (await import('../models/Workspace.js')).default;
            const workspace = await Workspace.findById(workspaceId);

            if (!workspace) {
                return res.status(404).json({ message: 'Workspace not found' });
            }

            const member = workspace.members.find(
                m => m.user.toString() === userId.toString()
            );

            if (!member) {
                return res.status(403).json({ message: 'Access denied' });
            }

            if (roles.length > 0 && !roles.includes(member.role)) {
                return res.status(403).json({ message: 'Insufficient permissions' });
            }

            req.workspace = workspace;
            req.memberRole = member.role;
            next();
        } catch (error) {
            next(error);
        }
    };
};
