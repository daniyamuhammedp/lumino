import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const getSubjects = async (req: Request, res: Response) => {
    try {
        const subjects = await (prisma as any).subject.findMany({
            orderBy: { name: 'asc' },
        });
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching subjects' });
    }
};

export const createSubject = async (req: Request, res: Response) => {
    try {
        const { name, description } = req.body;
        const subject = await (prisma as any).subject.create({
            data: { name, description },
        });
        res.status(201).json(subject);
    } catch (error) {
        res.status(500).json({ error: 'Error creating subject' });
    }
};

export const deleteSubject = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        await (prisma as any).subject.delete({
            where: { id },
        });
        res.json({ message: 'Subject deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting subject' });
    }
};
