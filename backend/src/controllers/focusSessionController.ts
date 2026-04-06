import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

export const getSessions = async (req: AuthRequest, res: Response) => {
    try {
        const sessions = await prisma.focusSession.findMany({
            where: { userId: req.user?.id },
            orderBy: { createdAt: 'desc' },
        });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching sessions' });
    }
};

export const logSession = async (req: AuthRequest, res: Response) => {
    try {
        const { startTime, endTime, duration } = req.body;
        const session = await prisma.focusSession.create({
            data: {
                startTime: new Date(startTime),
                endTime: endTime ? new Date(endTime) : null,
                duration: duration || 0,
                userId: req.user!.id,
            },
        });
        res.status(201).json(session);
    } catch (error) {
        res.status(500).json({ error: 'Error logging session' });
    }
};

export const updateFocusSession = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { endTime, duration } = req.body;
        const session = await prisma.focusSession.updateMany({
            where: { id, userId: req.user!.id },
            data: {
                endTime: endTime ? new Date(endTime) : undefined,
                duration: duration || undefined,
            },
        });
        res.json({ message: 'Session updated' });
    } catch (error) {
        res.status(500).json({ error: 'Error updating session' });
    }
};

