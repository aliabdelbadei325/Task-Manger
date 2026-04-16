import express from 'express';
import { uploadFile, deleteFile } from '../controllers/fileController.js';
import { auth } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validate.js';
import upload from '../utils/upload.js';

const router = express.Router();

router.use(auth);

router.post('/', upload.single('file'), uploadFile);
router.delete('/:id', idParamValidation, deleteFile);

export default router;
