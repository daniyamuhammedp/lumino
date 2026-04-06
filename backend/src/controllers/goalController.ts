import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

export const getGoals = async (req: AuthRequest, res: Response) => {
    try {
        const goals = await prisma.goal.findMany({
            where: { userId: req.user?.id },
            orderBy: { createdAt: 'desc' },
        });
        res.json(goals);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching goals' });
    }
};

export const createGoal = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, targetDate } = req.body as {
            title: string;
            description?: string;
            targetDate?: string;
        };
        const goal = await prisma.goal.create({
            data: {
                title,
                description,
                targetDate: targetDate ? new Date(targetDate) : null,
                userId: req.user!.id,
            },
        });
        res.status(201).json(goal);
    } catch (error) {
        res.status(500).json({ error: 'Error creating goal' });
    }
};

export const updateGoal = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { title, description, targetDate, isCompleted } = req.body as {
            title: string;
            description?: string;
            targetDate?: string;
            isCompleted?: boolean;
        };
        const goal = await prisma.goal.updateMany({
            where: { id, userId: req.user!.id },
            data: {
                title,
                description,
                targetDate: targetDate ? new Date(targetDate) : undefined,
                isCompleted,
            },
        });

        if (goal.count === 0) return res.status(404).json({ error: 'Goal not found' });
        res.json({ message: 'Goal updated' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating goal' });
    }
};

export const deleteGoal = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const goal = await prisma.goal.deleteMany({
            where: { id, userId: req.user!.id },
        });

        if (goal.count === 0) return res.status(404).json({ error: 'Goal not found' });
        res.json({ message: 'Goal deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting goal' });
    }
};
