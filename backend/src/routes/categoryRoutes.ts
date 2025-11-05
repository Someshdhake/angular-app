import express from 'express';
import { 
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryStats,
    getProductsByCategory,
    toggleCategoryStatus
} from '../controllers/categoryController';
import { authMiddleware, isAdmin } from '../middleware/auth';
import { validateCategory, validateObjectId } from '../middleware/validation';
import { cache } from '../middleware/cache';
import { rateLimiter } from '../middleware/rateLimiter';

const router = express.Router();

/**
 * @route   GET /api/categories
 * @desc    Get all categories with pagination and filtering
 * @access  Public
 */
router.get('/', [
    rateLimiter(100, 15), // 100 requests per 15 minutes
    cache(300)
], getAllCategories);


router.get('/stats', [
    rateLimiter(50, 15),
    cache(600)
], getCategoryStats);


router.get('/:id', [
    validateObjectId,
    rateLimiter(100, 15),
    cache(300)
], getCategoryById);


router.get('/:id/products', [
    validateObjectId,
    rateLimiter(100, 15),
    cache(300)
], getProductsByCategory);


router.post('/', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateCategory
], createCategory);

router.put('/:id', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId,
    validateCategory
], updateCategory);


router.patch('/:id/toggle', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId
], toggleCategoryStatus);


router.delete('/:id', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId
], deleteCategory);

export default router;