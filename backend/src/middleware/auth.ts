import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: any;
            userId?: string;
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key';
const TOKEN_EXPIRES_IN = process.env.TOKEN_EXPIRES_IN || '24h';

// Main authentication middleware
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Check for token in headers
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is missing'
            });
        }

        // Verify token
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;

        // Get user from database
        const user = await User.findById(decoded.userId).select('-password');
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User not found or inactive'
            });
        }

        // Add user to request object
        req.user = user;
        req.userId = user._id;
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                success: false,
                message: 'Token has expired'
            });
        }
        return res.status(401).json({
            success: false,
            message: 'Invalid authentication token'
        });
    }
};

// Admin check middleware
export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }
        next();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking admin status'
        });
    }
};

// Role-based authorization middleware
export const authorize = (roles: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await User.findById(req.userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!roles.includes(user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions'
                });
            }
            next();
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error checking user permissions'
            });
        }
    };
};

// Generate JWT token utility
export const generateToken = (userId: string): string => {
    return jwt.sign(
        { userId },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRES_IN }
    );
};