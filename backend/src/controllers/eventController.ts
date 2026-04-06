import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

export const getEvents = async (req: AuthRequest, res: Response) => {
    try {
        const events = await prisma.event.findMany({
            where: { userId: req.user?.id },
            orderBy: { startDate: 'asc' },
        });
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching events' });
    }
};

export const createEvent = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, startDate, endDate } = req.body as {
            title: string;
            description?: string;
            startDate: string;
            endDate: string;
        };
        const event = await prisma.event.create({
            data: {
                title,
                description,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                userId: req.user!.id,
            },
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ error: 'Error creating event' });
    }
};

export const deleteEvent = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const event = await prisma.event.deleteMany({
            where: { id, userId: req.user!.id },
        });

        if (event.count === 0) return res.status(404).json({ error: 'Event not found' });
        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting event' });
    }
};
