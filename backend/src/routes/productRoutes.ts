import express from 'express';
import { 
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    getProductsByCategory,
    getProductStats,
    toggleProductStatus
} from '../controllers/productController';
import { authMiddleware, isAdmin } from '../middleware/auth';
import { validateProduct, validateObjectId } from '../middleware/validation';
import { upload } from '../middleware/fileUpload';
import { cache } from '../middleware/cache';
import { rateLimiter } from '../middleware/rateLimiter';

const router = express.Router();


router.get('/', [
    rateLimiter(100, 15),
    cache(300),
], getAllProducts);


router.get('/search', [
    rateLimiter(50, 15),
    cache(300)
], searchProducts);


router.get('/stats', [
    rateLimiter(50, 15),
    authMiddleware,
    isAdmin,
    cache(600)
], getProductStats);


router.get('/category/:categoryId', [
    validateObjectId,
    rateLimiter(100, 15),
    cache(300)
], getProductsByCategory);


router.get('/:id', [
    validateObjectId,
    rateLimiter(100, 15),
    cache(300)
], getProductById);


router.post('/', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    upload.single('image'),
    validateProduct
], createProduct);


router.put('/:id', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId,
    upload.single('image'),
    validateProduct
], updateProduct);


router.patch('/:id/toggle', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId
], toggleProductStatus);


router.delete('/:id', [
    rateLimiter(20, 15),
    authMiddleware,
    isAdmin,
    validateObjectId
], deleteProduct);

export default router;