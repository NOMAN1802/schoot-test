import { Router } from 'express';
import { forgotPassword, login, register, resetPasswordController, verifyEmail } from './auth.controller.js';

const router = Router();

router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPasswordController);

export const authRouter = router;

