import express from 'express';
import {
    register,
    login,
    logout,
    getMe,
    updateProfile,
    changePassword,
    deleteAccount
} from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';
import { registerValidation, loginValidation } from '../middleware/validate.js';
import upload from '../utils/upload.js';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Protected routes
router.post('/logout', auth, logout);
router.get('/me', auth, getMe);
router.put('/profile', auth, upload.single('avatar'), updateProfile);
router.put('/password', auth, changePassword);
router.delete('/account', auth, deleteAccount);

export default router;
