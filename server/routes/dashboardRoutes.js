import express from 'express';
import { getDashboardStats, getRecentTasks, getProjectProgress, getActivities } from '../controllers/dashboardController.js';
import { getMyStats, getMyTasks } from '../controllers/userDashboardController.js';
import { auth } from '../middleware/auth.js';
import { requireManager } from '../middleware/roleAuth.js';

const router = express.Router();

router.use(auth);

// User-specific endpoints (all authenticated users)
router.get('/my-stats', getMyStats);
router.get('/my-tasks', getMyTasks);

// Manager-only endpoints
router.get('/stats', requireManager, getDashboardStats);
router.get('/project-progress', requireManager, getProjectProgress);
router.get('/activities', requireManager, getActivities);

// Available to all authenticated users
router.get('/recent-tasks', getRecentTasks);

export default router;
