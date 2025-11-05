import { User } from '../models/user';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../utils/email';

interface UserQuery {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    isActive?: boolean;
}

interface UserStats {
    total: number;
    active: number;
    admins: number;
    recentlyJoined: number;
}

export class UserService {
    /**
     * Create new user
     */
    async createUser(userData: Partial<User>): Promise<User> {
        try {
            const existingUser = await User.findOne({ email: userData.email });
            if (existingUser) {
                throw new Error('User with this email already exists');
            }

            const user = new User(userData);
            await user.save();

            return user;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error creating user');
        }
    }

    /**
     * Update user
     */
    async updateUser(userId: string, userData: Partial<User>): Promise<User> {
        try {
            if (userData.email) {
                const existingUser = await User.findOne({
                    email: userData.email,
                    _id: { $ne: userId }
                });
                if (existingUser) {
                    throw new Error('Email already in use');
                }
            }

            const user = await User.findByIdAndUpdate(
                userId,
                userData,
                { new: true, runValidators: true }
            ).select('-password');

            if (!user) {
                throw new Error('User not found');
            }

            return user;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error updating user');
        }
    }

    /**
     * Delete user
     */
    async deleteUser(userId: string): Promise<void> {
        try {
            const user = await User.findByIdAndDelete(userId);
            if (!user) {
                throw new Error('User not found');
            }
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error deleting user');
        }
    }

    /**
     * Get user by ID
     */
    async getUser(userId: string): Promise<User | null> {
        try {
            const user = await User.findById(userId).select('-password');
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching user');
        }
    }

    /**
     * Get all users with filtering and pagination
     */
    async getAllUsers(query: UserQuery = {}) {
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
                filter.$or = [
                    { username: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ];
            }

            const users = await User.find(filter)
                .select('-password')
                .sort({ [sortBy]: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const total = await User.countDocuments(filter);

            return {
                data: users,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalItems: total
                }
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error fetching users');
        }
    }

    /**
     * Get user statistics
     */
    async getUserStats(): Promise<UserStats> {
        try {
            const now = new Date();
            const lastMonth = new Date(now.setMonth(now.getMonth() - 1));

            const stats = await User.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        active: { $sum: { $cond: ['$isActive', 1, 0] } },
                        admins: { $sum: { $cond: ['$isAdmin', 1, 0] } },
                        recentlyJoined: {
                            $sum: {
                                $cond: [
                                    { $gte: ['$createdAt', lastMonth] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ]);

            return stats[0] || {
                total: 0,
                active: 0,
                admins: 0,
                recentlyJoined: 0
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error getting user statistics');
        }
    }

    /**
     * Reset password
     */
    async resetPassword(email: string): Promise<string> {
        try {
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error('User not found');
            }

            const resetToken = user.generateResetPasswordToken();
            await user.save();

            // Send reset email
            await sendEmail({
                to: user.email,
                subject: 'Password Reset Request',
                text: `Reset token: ${resetToken}`
            });

            return resetToken;
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error resetting password');
        }
    }

    /**
     * Change password
     */
    async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
        try {
            const user = await User.findById(userId);
            if (!user) {
                throw new Error('User not found');
            }

            const isValidPassword = await user.comparePassword(oldPassword);
            if (!isValidPassword) {
                throw new Error('Invalid current password');
            }

            user.password = newPassword;
            await user.save();
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Error changing password');
        }
    }
}