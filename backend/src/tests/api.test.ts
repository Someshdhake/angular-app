import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/user';
import { Category } from '../models/category';
import { Product } from '../models/product';

describe('API Tests', () => {
    let adminToken: string;
    let userToken: string;
    let testCategory: any;
    let testProduct: any;

    beforeAll(async () => {
        // Connect to test database
        await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test-db');

        // Create test admin user
        const adminUser = await User.create({
            username: 'admin',
            email: 'admin@test.com',
            password: 'admin123',
            isAdmin: true
        });

        // Create test regular user
        const regularUser = await User.create({
            username: 'user',
            email: 'user@test.com',
            password: 'user123'
        });

        // Get tokens
        const adminResponse = await request(app)
            .post('/api/auth/login')
            .send({ email: 'admin@test.com', password: 'admin123' });
        adminToken = adminResponse.body.token;

        const userResponse = await request(app)
            .post('/api/auth/login')
            .send({ email: 'user@test.com', password: 'user123' });
        userToken = userResponse.body.token;
    });

    afterAll(async () => {
        // Clean up database
        await User.deleteMany({});
        await Category.deleteMany({});
        await Product.deleteMany({});
        await mongoose.connection.close();
    });

    describe('Auth Endpoints', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    username: 'testuser',
                    email: 'test@test.com',
                    password: 'test123'
                });

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('token');
        });

        it('should login user', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'test@test.com',
                    password: 'test123'
                });

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('token');
        });
    });

    describe('Category Endpoints', () => {
        it('should create new category (admin only)', async () => {
            const res = await request(app)
                .post('/api/categories')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test Category',
                    description: 'Test Description'
                });

            expect(res.status).toBe(201);
            testCategory = res.body;
        });

        it('should get all categories', async () => {
            const res = await request(app)
                .get('/api/categories');

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBeTruthy();
        });

        it('should not allow non-admin to create category', async () => {
            const res = await request(app)
                .post('/api/categories')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    name: 'Test Category',
                    description: 'Test Description'
                });

            expect(res.status).toBe(403);
        });
    });

    describe('Product Endpoints', () => {
        it('should create new product (admin only)', async () => {
            const res = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test Product',
                    description: 'Test Description',
                    price: 99.99,
                    category: testCategory._id,
                    stock: 100
                });

            expect(res.status).toBe(201);
            testProduct = res.body;
        });

        it('should get all products', async () => {
            const res = await request(app)
                .get('/api/products');

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBeTruthy();
        });

        it('should search products', async () => {
            const res = await request(app)
                .get('/api/products/search')
                .query({ q: 'Test' });

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBeTruthy();
        });
    });

    describe('User Endpoints', () => {
        it('should get user profile', async () => {
            const res = await request(app)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('email');
        });

        it('should update user profile', async () => {
            const res = await request(app)
                .put('/api/users/profile')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    username: 'updateduser'
                });

            expect(res.status).toBe(200);
            expect(res.body.username).toBe('updateduser');
        });

        it('should get all users (admin only)', async () => {
            const res = await request(app)
                .get('/api/users')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBeTruthy();
        });
    });
});