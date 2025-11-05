import { Category } from '../models/category';
import { Product } from '../models/product';
import mongoose from 'mongoose';

interface CategoryQuery {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    isActive?: boolean;
}

interface CategoryStats {
    total: number;
    active: number;
    inactive: number;
    productsCount: { [key: string]: number };
}

export class CategoryService {
    /**
     * Get all categories with filtering and pagination
     */
    async getCategories(query: CategoryQuery) {
        try {
            const { 
                page = 1, 
                limit = 10, 
                search = '', 
                sortBy = 'createdAt',
                isActive 
            } = query;

            const filter: any = {};
            if (typeof isActive === 'boolean') {
                filter.isActive = isActive;
            }
            if (search) {
                filter.name = { $regex: search, $options: 'i' };
            }

            const categories = await Category.find(filter)
                .sort({ [sortBy]: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const total = await Category.countDocuments(filter);

            return {
                data: categories,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalItems: total
                }
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching categories');
        }
    }

    /**
     * Get category by ID
     */
    async getCategoryById(id: string) {
        try {
            const category = await Category.findById(id).lean();
            if (!category) {
                throw new Error('Category not found');
            }
            return category;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching category');
        }
    }

    /**
     * Create new category
     */
    async createCategory(categoryData: Partial<Category>) {
        try {
            const existingCategory = await Category.findOne({ 
                name: categoryData.name 
            });
            
            if (existingCategory) {
                throw new Error('Category with this name already exists');
            }

            const category = new Category(categoryData);
            await category.save();
            return category;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error creating category');
        }
    }

    /**
     * Update category
     */
    async updateCategory(id: string, updateData: Partial<Category>) {
        try {
            if (updateData.name) {
                const existingCategory = await Category.findOne({ 
                    name: updateData.name,
                    _id: { $ne: id }
                });
                
                if (existingCategory) {
                    throw new Error('Category with this name already exists');
                }
            }

            const category = await Category.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            if (!category) {
                throw new Error('Category not found');
            }

            return category;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error updating category');
        }
    }

    /**
     * Delete category
     */
    async deleteCategory(id: string) {
        try {
            const hasProducts = await Product.exists({ category: id });
            if (hasProducts) {
                throw new Error('Cannot delete category with associated products');
            }

            const category = await Category.findByIdAndDelete(id);
            if (!category) {
                throw new Error('Category not found');
            }

            return category;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error deleting category');
        }
    }

    /**
     * Get category statistics
     */
    async getCategoryStats(): Promise<CategoryStats> {
        try {
            const [total, active, productsPerCategory] = await Promise.all([
                Category.countDocuments(),
                Category.countDocuments({ isActive: true }),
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
                ])
            ]);

            const productsCount = productsPerCategory.reduce((acc: any, curr) => {
                if (curr.category[0]) {
                    acc[curr.category[0].name] = curr.count;
                }
                return acc;
            }, {});

            return {
                total,
                active,
                inactive: total - active,
                productsCount
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error getting category statistics');
        }
    }

    /**
     * Toggle category status
     */
    async toggleCategoryStatus(id: string) {
        try {
            const category = await Category.findById(id);
            if (!category) {
                throw new Error('Category not found');
            }

            category.isActive = !category.isActive;
            await category.save();

            return category;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error toggling category status');
        }
    }
}