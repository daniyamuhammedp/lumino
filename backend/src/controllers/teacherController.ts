import { Request, Response } from 'express';
import prisma from '../config/prisma';

interface AuthRequest extends Request {
    user?: { id: string; role: string };
}

// Get all students (Teacher only)
export const getStudents = async (req: AuthRequest, res: Response) => {
    try {
        const students = await prisma.user.findMany({
            where: { role: 'STUDENT' },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                tasks: {
                    where: { status: 'DONE' },
                    select: { id: true }
                }
            },
        });

        const formattedStudents = students.map((student: any) => ({
            id: student.id,
            name: student.name,
            email: student.email,
            joinedAt: student.createdAt,
            completedTasks: student.tasks.length
        }));

        res.json(formattedStudents);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching students' });
    }
};

// Create a task for a student
export const createTaskForStudent = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, dueDate, studentId } = req.body;
        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: 'TODO',
                dueDate: dueDate ? new Date(dueDate) : null,
                userId: studentId,
                creatorId: req.user!.id,
            },
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: 'Error creating task for student' });
    }
};

// Get all tasks created by the teacher
export const getCreatedTasks = async (req: AuthRequest, res: Response) => {
    try {
        const tasks = await prisma.task.findMany({
            where: { creatorId: req.user!.id },
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching created tasks' });
    }
};
// Get detailed information for a single student
export const getStudentDetailed = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const student = await prisma.user.findFirst({
            where: { id: id as string, role: 'STUDENT' },
            include: {
                tasks: {
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                    include: { submission: true }
                },
                goals: {
                    orderBy: { createdAt: 'desc' },
                    take: 5
                },
                attendanceRecords: {
                    include: { session: { include: { subject: true } } },
                    orderBy: { timestamp: 'desc' },
                    take: 10
                },
                focusSessions: {
                    orderBy: { startTime: 'desc' },
                    take: 5
                }
            }
        });

        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Calculate some stats
        const totalFocusMinutes = (student as any).focusSessions.reduce((acc: number, session: any) => acc + (session.duration || 0), 0) / 60;
        const tasksCompleted = (student as any).tasks.filter((t: any) => t.status === 'DONE').length;

        res.json({
            ...student,
            password: undefined, // Don't send password
            stats: {
                totalFocusMinutes: Math.round(totalFocusMinutes),
                tasksCompleted,
                totalTasks: (student as any).tasks.length
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching student details' });
    }
};
