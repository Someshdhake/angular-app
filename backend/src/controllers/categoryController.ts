import { Request, Response } from 'express';
import { Category } from '../models/category';

// Get all categories with pagination and search
export const getAllCategories = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string;

        const query = search 
            ? { name: { $regex: search, $options: 'i' } }
            : {};

        const categories = await Category.find(query)
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Category.countDocuments(query);

        res.status(200).json({
            categories,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error fetching categories', 
            error: error instanceof Error ? error.message : 'Unknown error' 
        });
    }
};

// Get category by ID with validation
export const getCategoryById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid category ID format' });
        }

        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error fetching category',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

// Create new category with validation
export const createCategory = async (req: Request, res: Response) => {
    try {
        const { name, description } = req.body;

        // Validate required fields
        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        // Check for duplicate category
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const newCategory = new Category({
            name,
            description,
            createdBy: req.user?._id // Assuming auth middleware adds user to req
        });

        const savedCategory = await newCategory.save();
        res.status(201).json(savedCategory);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error creating category',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

// Update category with validation
export const updateCategory = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid category ID format' });
        }

        // Check for duplicate name if name is being updated
        if (name) {
            const existingCategory = await Category.findOne({ 
                name, 
                _id: { $ne: id } 
            });
            if (existingCategory) {
                return res.status(400).json({ message: 'Category name already exists' });
            }
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            { 
                ...req.body,
                updatedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.status(200).json(updatedCategory);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error updating category',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};

// Delete category with related data check
export const deleteCategory = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid category ID format' });
        }

        // Check if category has related products
        const hasProducts = await Product.exists({ category: id });
        if (hasProducts) {
            return res.status(400).json({ 
                message: 'Cannot delete category with associated products' 
            });
        }

        const deletedCategory = await Category.findByIdAndDelete(id);
        if (!deletedCategory) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.status(200).json({ 
            message: 'Category deleted successfully',
            data: deletedCategory
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error deleting category',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};