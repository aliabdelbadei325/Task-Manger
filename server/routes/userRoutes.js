import express from 'express';
import { getUsers, getUser } from '../controllers/userController.js';
import { auth } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validate.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

router.get('/', getUsers);
router.get('/:id', idParamValidation, getUser);

export default router;
