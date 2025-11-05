/**
 * /src/app/models/product.ts
 *
 * Product model and related types used across the frontend application.
 * Keep this file minimal and serializable for API communication and forms.
 */

export type ID = string;

export enum Currency {
    USD = 'USD',
    EUR = 'EUR',
    GBP = 'GBP',
    JPY = 'JPY',
    CNY = 'CNY',
}

export interface Product {
    id: ID;
    name: string;
    slug?: string;
    description?: string;
    price: number;
    currency: Currency;
    images: string[]; // array of image URLs
    categoryId?: ID;
    tags?: string[];
    stock?: number;
    sku?: string;
    attributes?: Record<string, string | number | boolean>;
    isActive?: boolean;
    rating?: number; // average rating 0..5
    reviewsCount?: number;
    createdAt?: string; // ISO date
    updatedAt?: string; // ISO date
}

/**
 * Data required to create a new product (sent to API).
 * id, timestamps and computed fields are omitted.
 */
export type ProductCreate = Omit<
    Product,
    'id' | 'rating' | 'reviewsCount' | 'createdAt' | 'updatedAt'
> & { id?: ID };

/**
 * Data used to update an existing product. Must include id.
 */
export type ProductUpdate = Partial<Product> & { id: ID };

/**
 * Minimal shape used by product listing components / selectors.
 */
export interface ProductListItem {
    id: ID;
    name: string;
    slug?: string;
    price: number;
    currency: Currency;
    image?: string;
    isActive?: boolean;
}

/**
 * Default values for new product forms.
 */
export const defaultProductCreate: ProductCreate = {
    name: '',
    description: '',
    price: 0,
    currency: Currency.USD,
    images: [],
    tags: [],
    stock: 0,
    isActive: true,
    attributes: {},
};

/**
 * Type guard to check if an object looks like a Product.
 */
export function isProduct(obj: unknown): obj is Product {
    if (typeof obj !== 'object' || obj === null) return false;
    const p = obj as Record<string, unknown>;
    return (
        typeof p.id === 'string' &&
        typeof p.name === 'string' &&
        typeof p.price === 'number' &&
        Array.isArray(p.images)
    );
}

/**
 * Normalize partial server response into a Product with safe defaults.
 * Useful when your backend may omit optional fields.
 */
export function normalizeProduct(input: Partial<Product> & { id?: ID }): Product {
    const now = new Date().toISOString();
    return {
        id: input.id ?? (Math.random().toString(36).slice(2, 10) as ID),
        name: input.name ?? '',
        slug: input.slug,
        description: input.description ?? '',
        price: typeof input.price === 'number' ? input.price : 0,
        currency: input.currency ?? Currency.USD,
        images: Array.isArray(input.images) ? input.images : [],
        categoryId: input.categoryId,
        tags: Array.isArray(input.tags) ? input.tags : [],
        stock: typeof input.stock === 'number' ? input.stock : 0,
        sku: input.sku,
        attributes: input.attributes ?? {},
        isActive: typeof input.isActive === 'boolean' ? input.isActive : true,
        rating: typeof input.rating === 'number' ? input.rating : 0,
        reviewsCount: typeof input.reviewsCount === 'number' ? input.reviewsCount : 0,
        createdAt: input.createdAt ?? now,
        updatedAt: input.updatedAt ?? now,
    };
}