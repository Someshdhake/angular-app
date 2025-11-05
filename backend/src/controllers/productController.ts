import { Request, Response } from 'express';
import { ProductService } from '../services/productService';
import { IProduct } from '../models/product';

interface QueryParams {
    page?: string;
    limit?: string;
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sortBy?: string;
}

class ProductController {
    private productService: ProductService;

    constructor() {
        this.productService = new ProductService();
    }

    // Get all products with filtering, pagination and search
    public getProducts = async (req: Request, res: Response): Promise<void> => {
        try {
            const query: QueryParams = req.query;
            const products = await this.productService.getProducts(query);
            res.status(200).json(products);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };

    // Get product by ID
    public getProductById = async (req: Request, res: Response): Promise<void> => {
        try {
            const product = await this.productService.getProductById(req.params.id);
            if (!product) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }
            res.status(200).json({ success: true, data: product });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };

    // Create new product
    public createProduct = async (req: Request, res: Response): Promise<void> => {
        try {
            const productData: IProduct = {
                ...req.body,
                imageUrl: req.file?.path || req.body.imageUrl
            };
            const product = await this.productService.createProduct(productData);
            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: product
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };

    // Update product
    public updateProduct = async (req: Request, res: Response): Promise<void> => {
        try {
            const updateData = {
                ...req.body,
                ...(req.file && { imageUrl: req.file.path })
            };
            const updatedProduct = await this.productService.updateProduct(
                req.params.id,
                updateData
            );
            if (!updatedProduct) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Product updated successfully',
                data: updatedProduct
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };

    // Delete product
    public deleteProduct = async (req: Request, res: Response): Promise<void> => {
        try {
            const deleted = await this.productService.deleteProduct(req.params.id);
            if (!deleted) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Product deleted successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };

    // Search products
    public searchProducts = async (req: Request, res: Response): Promise<void> => {
        try {
            const { query } = req.query;
            const products = await this.productService.searchProducts(query as string);
            res.status(200).json({
                success: true,
                data: products
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Internal server error'
            });
        }
    };
}

export default ProductController;