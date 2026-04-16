import express from 'express';
import {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    removeMember
} from '../controllers/projectController.js';
import { auth, checkWorkspaceAccess } from '../middleware/auth.js';
import { createProjectValidation, idParamValidation } from '../middleware/validate.js';

import { requireManager } from '../middleware/roleAuth.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Project CRUD
router.route('/')
    .get(getProjects)
    .post(createProjectValidation, requireManager, createProject);

router.route('/:id')
    .get(idParamValidation, getProject)
    .put(idParamValidation, requireManager, updateProject)
    .delete(idParamValidation, requireManager, deleteProject);

// Member management
router.post('/:id/members', idParamValidation, requireManager, addMember);
router.delete('/:id/members/:userId', idParamValidation, requireManager, removeMember);

export default router;
