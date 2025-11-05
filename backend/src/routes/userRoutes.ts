import express from 'express';
import { 
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    loginUser,
    registerUser,
    forgotPassword,
    resetPassword,
    updateProfile,
    changePassword,
    getUserStats
} from '../controllers/userController';
import { authMiddleware, isAdmin } from '../middleware/auth';
import { validateUser, validateObjectId, validatePassword } from '../middleware/validation';
import { upload } from '../middleware/fileUpload';
import { rateLimiter } from '../middleware/rateLimiter';

const router = express.Router();


router.post('/register', [
    rateLimiter(20, 60),
    validateUser
], registerUser);


router.post('/login', [
    rateLimiter(60, 15)
], loginUser);


router.post('/forgot-password', [
    rateLimiter(5, 60)
], forgotPassword);


router.post('/reset-password/:token', [
    rateLimiter(5, 60),
    validatePassword
], resetPassword);


router.get('/', [
    authMiddleware,
    isAdmin,
    rateLimiter(100, 15)
], getAllUsers);


router.get('/stats', [
    authMiddleware,
    isAdmin,
    rateLimiter(50, 15)
], getUserStats);


router.get('/:id', [
    authMiddleware,
    validateObjectId,
    rateLimiter(100, 15)
], getUserById);


router.put('/profile', [
    authMiddleware,
    upload.single('profileImage'),
    validateUser,
    rateLimiter(20, 15)
], updateProfile);


router.put('/change-password', [
    authMiddleware,
    validatePassword,
    rateLimiter(5, 60)
], changePassword);


router.put('/:id', [
    authMiddleware,
    isAdmin,
    validateObjectId,
    validateUser,
    rateLimiter(20, 15)
], updateUser);


router.delete('/:id', [
    authMiddleware,
    isAdmin,
    validateObjectId,
    rateLimiter(20, 15)
], deleteUser);

export default router;