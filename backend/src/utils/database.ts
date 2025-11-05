import mongoose from 'mongoose';
import { logger } from './logger';

interface DatabaseConfig {
    url: string;
    options?: mongoose.ConnectOptions;
    maxRetries?: number;
    retryDelayMs?: number;
}

class Database {
    private static instance: Database;
    private isConnected = false;
    private connecting = false;

    private constructor() {
        mongoose.connection.on('connected', () => {
            this.isConnected = true;
            this.connecting = false;
            logger.info('MongoDB connected successfully');
        });

        mongoose.connection.on('error', (err) => {
            this.isConnected = false;
            logger.error('MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            this.isConnected = false;
            logger.warn('MongoDB disconnected');
        });

        process.on('SIGINT', async () => {
            logger.info('SIGINT received — closing MongoDB connection');
            await this.disconnect();
            process.exit(0);
        });

        process.on('SIGTERM', async () => {
            logger.info('SIGTERM received — closing MongoDB connection');
            await this.disconnect();
            process.exit(0);
        });
    }

    public static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }

    public async connect(config: DatabaseConfig): Promise<void> {
        if (this.isConnected) {
            logger.info('Using existing MongoDB connection');
            return;
        }
        if (this.connecting) {
            logger.info('MongoDB connection already in progress');
            return;
        }

        this.connecting = true;

        const {
            url,
            options = {},
            maxRetries = 5,
            retryDelayMs = 2000
        } = config;

        // sensible default options (mongoose v7 ignores legacy options but harmless)
        const defaultOptions: mongoose.ConnectOptions = {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            family: 4,
            ...options
        };

        let attempt = 0;
        while (attempt <= maxRetries) {
            try {
                attempt += 1;
                logger.info(`Connecting to MongoDB (attempt ${attempt})`);
                await mongoose.connect(url, defaultOptions);
                // successful connect will trigger 'connected' event
                return;
            } catch (err) {
                logger.error(`MongoDB connect attempt ${attempt} failed:`, err);
                if (attempt > maxRetries) {
                    this.connecting = false;
                    logger.error('Max MongoDB connect attempts reached');
                    throw new Error('Failed to connect to MongoDB');
                }
                const delay = retryDelayMs * attempt;
                logger.info(`Retrying MongoDB connection in ${delay}ms`);
                // eslint-disable-next-line no-await-in-loop
                await new Promise((r) => setTimeout(r, delay));
            }
        }
    }

    public async disconnect(): Promise<void> {
        try {
            if (mongoose.connection.readyState === 0) {
                logger.info('MongoDB connection already closed');
                this.isConnected = false;
                return;
            }
            await mongoose.connection.close(false);
            this.isConnected = false;
            logger.info('MongoDB connection closed');
        } catch (error) {
            logger.error('Error disconnecting from MongoDB:', error);
            throw new Error('Failed to disconnect from MongoDB');
        }
    }

    public getConnectionStatus(): boolean {
        return this.isConnected;
    }
}

// Export database configuration
export const dbConfig: DatabaseConfig = {
    url: process.env.MONGODB_URI || 'mongodb://localhost:27017/fullstack-system',
    options: {
        // autoIndex useful in development; production typically disables it
        autoIndex: process.env.NODE_ENV === 'development',
        maxPoolSize: 10,
        minPoolSize: 2,
        retryWrites: true
    },
    maxRetries: 5,
    retryDelayMs: 2000
};

// Export singleton instance
export const db = Database.getInstance();