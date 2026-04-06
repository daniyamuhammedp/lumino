import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

export const getDailyActivities = async (req: AuthRequest, res: Response) => {
    try {
        const activities = await (prisma as any).dailyActivity.findMany({
            where: { userId: req.user?.id },
            include: { subject: true },
            orderBy: [
                { date: 'desc' },
                { startTime: 'asc' }
            ],
        });
        res.json(activities);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching daily activities' });
    }
};

export const createDailyActivity = async (req: AuthRequest, res: Response) => {
    try {
        const { activity, duration, status, date, subjectId, startTime, type } = req.body;
        const newActivity = await (prisma as any).dailyActivity.create({
            data: {
                activity,
                duration,
                status: status || 'COMPLETED',
                date: date ? new Date(date) : new Date(),
                startTime: startTime ? new Date(startTime) : null,
                type: type || 'ACTIVITY',
                userId: req.user!.id,
                subjectId,
            },
        });
        res.status(201).json(newActivity);
    } catch (error) {
        console.error('Create error:', error);
        res.status(500).json({ error: 'Error creating daily activity' });
    }
};

export const updateDailyActivity = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { activity, duration, status, date, subjectId, startTime, type } = req.body;
        const updated = await (prisma as any).dailyActivity.updateMany({
            where: { id, userId: req.user!.id },
            data: {
                activity,
                duration,
                status,
                date: date ? new Date(date) : undefined,
                startTime: startTime ? new Date(startTime) : undefined,
                type,
                subjectId,
            },
        });

        if (updated.count === 0) return res.status(404).json({ error: 'Activity not found' });

        res.json({ message: 'Activity updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating daily activity' });
    }
};

export const deleteDailyActivity = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const deleted = await (prisma as any).dailyActivity.deleteMany({
            where: { id, userId: req.user!.id },
        });

        if (deleted.count === 0) return res.status(404).json({ error: 'Activity not found' });

        res.json({ message: 'Activity deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting daily activity' });
    }
};
