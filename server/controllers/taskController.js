import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Task from '../models/Task.js';
import { logActivity } from './activityController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Get all tasks for a workspace
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res, next) => {
    try {
        const { workspaceId, projectId, status, priority, assignee, search } = req.query;

        const query = { workspace: workspaceId };

        if (projectId) query.project = projectId;
        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (assignee) query.assignee = assignee;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const tasks = await Task.find(query)
            .populate('assignee', 'fullName email avatar')
            .populate('createdBy', 'fullName email')
            .populate('project', 'name color')
            .sort({ order: 1, createdAt: -1 });

        res.json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
export const getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignee', 'fullName email avatar')
            .populate('createdBy', 'fullName email')
            .populate('project', 'name color')
            .populate('comments.user', 'fullName avatar');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({
            success: true,
            task
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate, labels, assignee, project, workspaceId } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate,
            labels,
            assignee,
            project,
            workspace: workspaceId,
            createdBy: req.user._id
        });

        const populatedTask = await Task.findById(task._id)
            .populate('assignee', 'fullName email avatar')
            .populate('createdBy', 'fullName email')
            .populate('project', 'name color');

        res.status(201).json({
            success: true,
            task: populatedTask
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
    try {
        const allowedUpdates = [
            'title', 'description', 'status', 'priority',
            'dueDate', 'labels', 'assignee', 'project', 'order'
        ];

        const updates = {};
        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        )
            .populate('assignee', 'fullName email avatar')
            .populate('createdBy', 'fullName email')
            .populate('project', 'name color');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({
            success: true,
            task
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
export const addComment = async (req, res, next) => {
    try {
        const { text } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.comments.push({
            user: req.user._id,
            text
        });

        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate('comments.user', 'fullName avatar');

        res.json({
            success: true,
            comments: updatedTask.comments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update task status (quick update)
// @route   PATCH /api/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!['todo', 'in-progress', 'done'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({
            success: true,
            task
        });
    } catch (error) {
        next(error);
    }
};
import File from '../models/File.js';

// @desc    Get all files (attachments) across all tasks
// @route   GET /api/tasks/files
// @access  Private
export const getFiles = async (req, res, next) => {
    try {
        const tasks = await Task.find({ workspace: req.query.workspaceId })
            .select('attachments title project')
            .populate('project', 'name');

        const files = tasks.reduce((acc, task) => {
            const taskFiles = task.attachments.map(file => ({
                ...file.toObject(),
                taskId: task._id,
                taskTitle: task.title,
                projectName: task.project?.name || 'General'
            }));
            return [...acc, ...taskFiles];
        }, []);

        // Also get general files
        const generalFilesData = await File.find({ workspace: req.query.workspaceId });
        const generalFiles = generalFilesData.map(f => ({
            ...f.toObject(),
            taskTitle: 'General Workspace',
            projectName: 'Shared'
        }));

        res.json({
            success: true,
            files: [...files, ...generalFiles]
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add attachment to task
// @route   POST /api/tasks/:id/attachments
// @access  Private
export const addAttachment = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        const attachment = {
            name: req.file.originalname,
            url,
            type: req.file.mimetype.split('/')[0]
        };

        task.attachments.push(attachment);
        await task.save();

        res.json({
            success: true,
            attachments: task.attachments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete attachment from task
// @route   DELETE /api/tasks/:id/attachments/:attachmentId
// @access  Private
export const deleteAttachment = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const attachmentId = req.params.attachmentId;
        const attachment = task.attachments.id(attachmentId);

        if (attachment && attachment.url && attachment.url.includes('/uploads/')) {
            const fileName = attachment.url.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', fileName);

            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        task.attachments = task.attachments.filter(
            a => a._id.toString() !== attachmentId
        );
        await task.save();

        res.json({
            success: true,
            attachments: task.attachments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add subtask to task
// @route   POST /api/tasks/:id/subtasks
// @access  Private
export const addSubtask = async (req, res, next) => {
    try {
        const { title } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.subtasks.push({ title });
        await task.save();

        await logActivity({
            user: req.user._id,
            action: 'added subtask to',
            targetType: 'Task',
            targetId: task._id,
            targetName: task.title,
            workspace: task.workspace,
            details: `Subtask: ${title}`
        });

        res.json({
            success: true,
            subtasks: task.subtasks
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle subtask status
// @route   PATCH /api/tasks/:id/subtasks/:subtaskId
// @access  Private
export const toggleSubtask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const subtask = task.subtasks.id(req.params.subtaskId);
        if (!subtask) {
            return res.status(404).json({ message: 'Subtask not found' });
        }

        subtask.isCompleted = !subtask.isCompleted;
        await task.save();

        await logActivity({
            user: req.user._id,
            action: subtask.isCompleted ? 'completed subtask in' : 'uncompleted subtask in',
            targetType: 'Task',
            targetId: task._id,
            targetName: task.title,
            workspace: task.workspace,
            details: `Subtask: ${subtask.title}`
        });

        res.json({
            success: true,
            subtasks: task.subtasks
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete subtask from task
// @route   DELETE /api/tasks/:id/subtasks/:subtaskId
// @access  Private
export const deleteSubtask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.subtasks = task.subtasks.filter(
            s => s._id.toString() !== req.params.subtaskId
        );
        await task.save();

        res.json({
            success: true,
            subtasks: task.subtasks
        });
    } catch (error) {
        next(error);
    }
};
