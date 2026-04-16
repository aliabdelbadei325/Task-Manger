import express from 'express';
import {
    createWorkspace,
    getMyWorkspaces,
    addWorkspaceMember,
    removeWorkspaceMember,
    updateMemberRole,
    updateWorkspace,
    deleteWorkspace
} from '../controllers/workspaceController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

router.route('/')
    .get(getMyWorkspaces)
    .post(createWorkspace);

router.route('/:id')
    .put(updateWorkspace)
    .delete(deleteWorkspace);

router.post('/:id/members', addWorkspaceMember);
router.delete('/:id/members/:memberId', removeWorkspaceMember);
router.patch('/:id/members/:memberId', updateMemberRole);

export default router;
