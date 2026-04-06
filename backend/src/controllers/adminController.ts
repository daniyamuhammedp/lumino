import { Request, Response } from 'express';
import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

// Create a new user (Admin only)
export const createUser = async (req: AuthRequest, res: Response) => {
    try {
        const { name, email, phone, password, role } = req.body;

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email }, { phone }],
            },
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User already exists with this email or phone' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                phone,
                password: hashedPassword,
                role: role || 'STUDENT',
            },
        });

        const { password: _, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Error creating user' });
    }
};


// Get all users (Admin only)
export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true,
            },
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching users' });
    }
};

// Delete any user (Admin only)
export const deleteUser = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };

        // Prevent deleting yourself
        if (id === req.user?.id) {
            return res.status(400).json({ error: 'Cannot delete your own admin account.' });
        }

        const user = await prisma.user.delete({
            where: { id },
        });

        res.json({ message: 'User deleted successfully', userId: user.id });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting user' });
    }
};
