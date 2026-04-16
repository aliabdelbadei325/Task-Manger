import express from 'express';
import {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask,
    addComment,
    updateTaskStatus,
    getFiles,
    addAttachment,
    deleteAttachment,
    addSubtask,
    toggleSubtask,
    deleteSubtask
} from '../controllers/taskController.js';
import { auth, checkWorkspaceAccess } from '../middleware/auth.js';
import { createTaskValidation, updateTaskValidation, idParamValidation } from '../middleware/validate.js';

import { requireManager } from '../middleware/roleAuth.js';
import upload from '../utils/upload.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Task CRUD
router.route('/')
    .get(getTasks)
    .post(createTaskValidation, requireManager, createTask);

router.get('/files', getFiles);

router.route('/:id')
    .get(idParamValidation, getTask)
    .put(updateTaskValidation, requireManager, updateTask)
    .delete(idParamValidation, requireManager, deleteTask);

// Quick status update
router.patch('/:id/status', idParamValidation, updateTaskStatus);

// Comments
router.post('/:id/comments', idParamValidation, addComment);

// Attachments
router.post('/:id/attachments', idParamValidation, upload.single('file'), addAttachment);
router.delete('/:id/attachments/:attachmentId', idParamValidation, deleteAttachment);

// Subtasks
router.post('/:id/subtasks', idParamValidation, addSubtask);
router.patch('/:id/subtasks/:subtaskId', idParamValidation, toggleSubtask);
router.delete('/:id/subtasks/:subtaskId', idParamValidation, deleteSubtask);

export default router;
