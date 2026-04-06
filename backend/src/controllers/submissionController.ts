import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
    file?: Express.Multer.File;
}

export const submitTask = async (req: AuthRequest, res: Response) => {
    try {
        const { taskId, content } = req.body;
        const studentId = req.user!.id;

        // Handle file URL from uploaded file
        let fileUrl = req.body.fileUrl; // fallback
        if (req.file) {
            fileUrl = `/uploads/submissions/${req.file.filename}`;
        }

        // Check if task exists and is assigned to this student
        const task = await (prisma as any).task.findUnique({
            where: { id: taskId }
        });

        if (!task || task.userId !== studentId) {
            return res.status(403).json({ error: 'Task not found or not assigned to you' });
        }

        const submission = await (prisma as any).submission.upsert({
            where: { taskId },
            update: {
                content,
                fileUrl,
                submittedAt: new Date(),
            },
            create: {
                taskId,
                studentId,
                content,
                fileUrl,
            },
        });

        // Update task status
        await (prisma as any).task.update({
            where: { id: taskId },
            data: { status: 'SUBMITTED' }
        });

        res.status(201).json(submission);
    } catch (error) {
        console.error('Submission error:', error);
        res.status(500).json({ error: 'Error submitting task' });
    }
};

export const getSubmissionsForTeacher = async (req: AuthRequest, res: Response) => {
    try {
        const teacherId = req.user!.id;
        const submissions = await (prisma as any).submission.findMany({
            where: {
                task: {
                    creatorId: teacherId
                }
            },
            include: {
                task: true,
                student: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { submittedAt: 'desc' }
        });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching submissions' });
    }
};

export const gradeSubmission = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { feedback, grade } = req.body;

        const submission = await (prisma as any).submission.update({
            where: { id },
            data: {
                feedback,
                grade,
            }
        });

        res.json(submission);
    } catch (error) {
        res.status(500).json({ error: 'Error grading submission' });
    }
};

export const getStudentGrades = async (req: AuthRequest, res: Response) => {
    try {
        const studentId = req.user!.id;
        const submissions = await (prisma as any).submission.findMany({
            where: {
                studentId,
                grade: { not: null }
            },
            include: {
                task: true
            },
            orderBy: { submittedAt: 'desc' },
            take: 5
        });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching grades' });
    }
};
