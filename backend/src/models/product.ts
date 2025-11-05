import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    category: mongoose.Types.ObjectId;
    stock: number;
    imageUrl: string;
    sku?: string;
    isActive: boolean;
    tags: string[];
    ratings: {
        rating: number;
        user: mongoose.Types.ObjectId;
        comment?: string;
    }[];
    averageRating: number;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [100, 'Product name cannot exceed 100 characters'],
        index: true
    },
    description: {
        type: String,
        required: [true, 'Product description is required'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    price: {
        type: Number,
        required: [true, 'Product price is required'],
        min: [0, 'Price cannot be negative'],
        index: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Product category is required'],
        index: true
    },
    stock: {
        type: Number,
        required: [true, 'Product stock is required'],
        min: [0, 'Stock cannot be negative'],
        default: 0,
        index: true
    },
    imageUrl: {
        type: String,
        required: [true, 'Product image URL is required']
    },
    sku: {
        type: String,
        sparse: true,
        unique: true,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    ratings: [{
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    }
}, {
    timestamps: true
});

// Indexes for improved query performance
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1, stock: 1 });

// Virtual field for formatted price
productSchema.virtual('formattedPrice').get(function() {
    return `$${this.price.toFixed(2)}`;
});

// Pre-save middleware to update average rating
productSchema.pre('save', function(next) {
    if (this.ratings?.length > 0) {
        const sum = this.ratings.reduce((acc, curr) => acc + curr.rating, 0);
        this.averageRating = sum / this.ratings.length;
    }
    next();
});

// Method to check stock availability
productSchema.methods.isInStock = function(): boolean {
    return this.stock > 0;
};

// Static method to find products by price range
productSchema.statics.findByPriceRange = function(min: number, max: number) {
    return this.find({ price: { $gte: min, $lte: max } });
};

export const Product = mongoose.model<IProduct>('Product', productSchema);