import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

// Get all tasks for the logged-in user
export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const tasks = await prisma.task.findMany({
            where: { userId: req.user?.id },
            orderBy: { createdAt: 'desc' },
        });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching tasks' });
    }
};

// Create a new task
export const createTask = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, status, dueDate } = req.body as {
            title: string;
            description?: string;
            status: string;
            dueDate?: string;
        };
        const task = await prisma.task.create({
            data: {
                title,
                description,
                status,
                dueDate: dueDate ? new Date(dueDate) : null,
                userId: req.user!.id,
            },
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: 'Error creating task' });
    }
};

// Update a task
export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { title, description, status, dueDate } = req.body as {
            title: string;
            description?: string;
            status: string;
            dueDate?: string;
        };
        const task = await prisma.task.updateMany({
            where: { id, userId: req.user!.id },
            data: {
                title,
                description,
                status,
                dueDate: dueDate ? new Date(dueDate) : undefined,
            },
        });

        if (task.count === 0) return res.status(404).json({ error: 'Task not found' });

        res.json({ message: 'Task updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating task' });
    }
};

// Delete a task
export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const task = await prisma.task.deleteMany({
            where: { id, userId: req.user!.id },
        });

        if (task.count === 0) return res.status(404).json({ error: 'Task not found' });

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting task' });
    }
};
