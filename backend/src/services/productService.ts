import { Product } from '../models/product';
import { Category } from '../models/category';
import mongoose from 'mongoose';

interface ProductQuery {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
    isActive?: boolean;
}

interface ProductStats {
    total: number;
    active: number;
    outOfStock: number;
    byCategory: { [key: string]: number };
    priceRange: {
        min: number;
        max: number;
        avg: number;
    };
}

export class ProductService {
    /**
     * Get all products with filtering and pagination
     */
    async getProducts(query: ProductQuery) {
        try {
            const { 
                page = 1, 
                limit = 10, 
                search = '', 
                category,
                minPrice,
                maxPrice,
                sortBy = 'createdAt',
                isActive 
            } = query;

            const filter: any = {};

            // Apply filters
            if (typeof isActive === 'boolean') {
                filter.isActive = isActive;
            }
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }
            if (category) {
                filter.category = new mongoose.Types.ObjectId(category);
            }
            if (minPrice !== undefined || maxPrice !== undefined) {
                filter.price = {};
                if (minPrice !== undefined) filter.price.$gte = minPrice;
                if (maxPrice !== undefined) filter.price.$lte = maxPrice;
            }

            const products = await Product.find(filter)
                .sort({ [sortBy]: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate('category', 'name')
                .lean();

            const total = await Product.countDocuments(filter);

            return {
                data: products,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalItems: total
                }
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching products');
        }
    }

    /**
     * Get product by ID
     */
    async getProductById(id: string) {
        try {
            const product = await Product.findById(id)
                .populate('category', 'name')
                .lean();

            if (!product) {
                throw new Error('Product not found');
            }
            return product;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching product');
        }
    }

    /**
     * Create new product
     */
    async createProduct(productData: Partial<Product>) {
        try {
            // Validate category exists
            const categoryExists = await Category.exists({ 
                _id: productData.category 
            });
            
            if (!categoryExists) {
                throw new Error('Invalid category');
            }

            const product = new Product(productData);
            await product.save();
            
            return product.populate('category', 'name');
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error creating product');
        }
    }

    /**
     * Update product
     */
    async updateProduct(id: string, updateData: Partial<Product>) {
        try {
            if (updateData.category) {
                const categoryExists = await Category.exists({ 
                    _id: updateData.category 
                });
                if (!categoryExists) {
                    throw new Error('Invalid category');
                }
            }

            const product = await Product.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            ).populate('category', 'name');

            if (!product) {
                throw new Error('Product not found');
            }

            return product;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error updating product');
        }
    }

    /**
     * Delete product
     */
    async deleteProduct(id: string) {
        try {
            const product = await Product.findByIdAndDelete(id);
            if (!product) {
                throw new Error('Product not found');
            }
            return product;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error deleting product');
        }
    }

    /**
     * Get product statistics
     */
    async getProductStats(): Promise<ProductStats> {
        try {
            const [basicStats, categoryStats, priceStats] = await Promise.all([
                Product.aggregate([
                    {
                        $group: {
                            _id: null,
                            total: { $sum: 1 },
                            active: { 
                                $sum: { $cond: ['$isActive', 1, 0] } 
                            },
                            outOfStock: { 
                                $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } 
                            }
                        }
                    }
                ]),
                Product.aggregate([
                    {
                        $group: {
                            _id: '$category',
                            count: { $sum: 1 }
                        }
                    },
                    {
                        $lookup: {
                            from: 'categories',
                            localField: '_id',
                            foreignField: '_id',
                            as: 'category'
                        }
                    }
                ]),
                Product.aggregate([
                    {
                        $group: {
                            _id: null,
                            minPrice: { $min: '$price' },
                            maxPrice: { $max: '$price' },
                            avgPrice: { $avg: '$price' }
                        }
                    }
                ])
            ]);

            const { total, active, outOfStock } = basicStats[0] || 
                { total: 0, active: 0, outOfStock: 0 };

            const byCategory = categoryStats.reduce((acc: any, curr) => {
                if (curr.category[0]) {
                    acc[curr.category[0].name] = curr.count;
                }
                return acc;
            }, {});

            const { minPrice, maxPrice, avgPrice } = priceStats[0] || 
                { minPrice: 0, maxPrice: 0, avgPrice: 0 };

            return {
                total,
                active,
                outOfStock,
                byCategory,
                priceRange: {
                    min: minPrice,
                    max: maxPrice,
                    avg: Math.round(avgPrice * 100) / 100
                }
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error getting product statistics');
        }
    }

    /**
     * Toggle product status
     */
    async toggleProductStatus(id: string) {
        try {
            const product = await Product.findById(id);
            if (!product) {
                throw new Error('Product not found');
            }

            product.isActive = !product.isActive;
            await product.save();

            return product;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error toggling product status');
        }
    }

    /**
     * Search products
     */
    async searchProducts(searchTerm: string) {
        try {
            return await Product.find(
                { $text: { $search: searchTerm } },
                { score: { $meta: 'textScore' } }
            )
            .sort({ score: { $meta: 'textScore' } })
            .populate('category', 'name')
            .lean();
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error searching products');
        }
    }
}