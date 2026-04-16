import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import File from '../models/File.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload a general file to workspace
// @route   POST /api/files
// @access  Private
export const uploadFile = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { workspaceId } = req.body;
        const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

        const file = await File.create({
            name: req.file.originalname,
            url,
            type: req.file.mimetype.split('/')[0],
            workspace: workspaceId,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            file
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a general file
// @route   DELETE /api/files/:id
// @access  Private
export const deleteFile = async (req, res, next) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Physically delete file from /uploads folder
        if (file.url && file.url.includes('/uploads/')) {
            const fileName = file.url.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', fileName);

            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await file.deleteOne();

        res.json({
            success: true,
            message: 'File deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
