import { Request, Response } from 'express';
import prisma from '../config/prisma';

// Teacher: Create attendance session
export const createSession = async (req: Request, res: Response) => {
    try {
        const { subjectId, durationMinutes } = req.body;
        const teacherId = (req as any).user.id;

        // Generate random 4-digit code
        const code = Math.floor(1000 + Math.random() * 9000).toString();
        const expiresAt = new Date(Date.now() + durationMinutes * 60000);

        const session = await prisma.attendanceSession.create({
            data: {
                subjectId,
                teacherId,
                code,
                expiresAt,
                isActive: true
            }
        });

        res.status(201).json({
            message: 'Attendance session created',
            session: {
                ...session,
                code // Send code back to teacher
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create session' });
    }
};

// Student: Get active sessions for their subjects
export const getActiveSessions = async (req: Request, res: Response) => {
    try {
        const sessions = await prisma.attendanceSession.findMany({
            where: {
                isActive: true,
                expiresAt: { gt: new Date() }
            },
            include: {
                subject: true,
                teacher: { select: { name: true } }
            }
        });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch active sessions' });
    }
};

// Student: Check-in with code
export const checkIn = async (req: Request, res: Response) => {
    try {
        const { sessionId, code } = req.body;
        const studentId = (req as any).user.id;

        // NEW: Check if student already marked attendance for ANY session today
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const existingDailyRecord = await prisma.attendanceRecord.findFirst({
            where: {
                studentId,
                timestamp: {
                    gte: todayStart,
                    lte: todayEnd
                }
            }
        });

        if (existingDailyRecord) {
            return res.status(400).json({ error: 'You have already marked your attendance for today' });
        }

        const session = await prisma.attendanceSession.findUnique({
            where: { id: sessionId }
        });

        if (!session || !session.isActive || session.expiresAt < new Date()) {
            return res.status(400).json({ error: 'Session is no longer active' });
        }

        if (session.code !== code) {
            return res.status(400).json({ error: 'Invalid attendance code' });
        }

        // Attendance marking logic:
        // 9:30 to 3:30 full, but 10:00 or above is half day
        const now = new Date();
        const hour = now.getHours();
        const minutes = now.getMinutes();
        const checkInTime = hour + minutes / 60;

        let status = 'PRESENT';
        if (checkInTime > 10.0) { // After 10:00 AM
            status = 'HALF_DAY';
        }

        const record = await prisma.attendanceRecord.create({
            data: {
                sessionId,
                studentId,
                status
            }
        });

        res.status(201).json({
            message: `Attendance marked successfully as ${status === 'PRESENT' ? 'Full Day' : 'Half Day'}`,
            record
        });
    } catch (error) {
        if ((error as any).code === 'P2002') {
            return res.status(400).json({ error: 'You have already checked-in for this session' });
        }
        res.status(500).json({ error: 'Failed to mark attendance' });
    }
};

export const getHistory = async (req: Request, res: Response) => {
    try {
        const { month, year } = req.query;
        const currentYear = year ? parseInt(year as string) : new Date().getFullYear();
        const currentMonth = month ? parseInt(month as string) : new Date().getMonth();

        const startDate = new Date(currentYear, currentMonth, 1);
        const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

        // Fetch all students
        const students = await prisma.user.findMany({
            where: { role: 'STUDENT' },
            select: { id: true, name: true, email: true }
        });

        // Fetch all sessions created in this month (to define active days/columns)
        const sessionsInMonth = await prisma.attendanceSession.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                subject: true
            }
        });

        // Fetch ALL records created in this month (for ANY session)
        const recordsInMonth = await prisma.attendanceRecord.findMany({
            where: {
                timestamp: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                session: {
                    include: {
                        subject: true
                    }
                }
            }
        });

        // Group records by student and date
        const history = students.map(student => {
            const studentRecordsMap = new Map();

            // Use the records directly
            const studentMonthRecords = recordsInMonth.filter(r => r.studentId === student.id);

            studentMonthRecords.forEach(record => {
                const dateStr = new Date(record.timestamp).toLocaleDateString('en-CA');
                // Keep the "best" status if multiple records on same day
                if (!studentRecordsMap.has(dateStr) || record.status === 'PRESENT') {
                    studentRecordsMap.set(dateStr, {
                        date: record.timestamp,
                        status: record.status,
                        subject: record.session.subject.name,
                        timestamp: record.timestamp
                    });
                }
            });

            return {
                ...student,
                records: Array.from(studentRecordsMap.values())
            };
        });

        // Combine session creation days and record days to define "active columns"
        const sessionDays = sessionsInMonth.map(s => new Date(s.createdAt).toLocaleDateString('en-CA'));
        const recordDays = recordsInMonth.map(r => new Date(r.timestamp).toLocaleDateString('en-CA'));
        const activeDays = Array.from(new Set([...sessionDays, ...recordDays]));

        res.json({
            history,
            sessions: sessionsInMonth.map(s => ({
                id: s.id,
                date: s.createdAt,
                subject: s.subject.name
            })),
            activeDays
        });
    } catch (error) {
        console.error('History Error:', error);
        res.status(500).json({ error: 'Failed to fetch attendance history' });
    }
};

// Teacher: Get session records
export const getSessionRecords = async (req: Request, res: Response) => {
    try {
        const { sessionId } = req.params as { sessionId: string };
        const records = await prisma.attendanceRecord.findMany({
            where: { sessionId },
            include: {
                student: { select: { name: true, email: true } }
            }
        });
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch records' });
    }
};

// Student: Get their own attendance history
export const getMyHistory = async (req: Request, res: Response) => {
    try {
        const studentId = (req as any).user.id;
        const { month, year } = req.query;
        const currentYear = year ? parseInt(year as string) : new Date().getFullYear();
        const currentMonth = month ? parseInt(month as string) : new Date().getMonth();

        const startDate = new Date(currentYear, currentMonth, 1);
        const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

        const records = await prisma.attendanceRecord.findMany({
            where: {
                studentId,
                timestamp: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                session: {
                    include: {
                        subject: true
                    }
                }
            },
            orderBy: { timestamp: 'desc' }
        });

        res.json(records);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch your attendance history' });
    }
};
// Mark attendance manually (Teachers/Admins can mark anyone, Students can only mark themselves)
export const markManual = async (req: Request, res: Response) => {
    console.log('--- Received markManual request ---');
    try {
        let { studentId, sessionId, status, timestamp } = req.body;
        const userId = (req as any).user.id;
        const userRole = (req as any).user.role;

        // If it's a student, ignore the studentId from body and use their own ID
        if (userRole === 'STUDENT') {
            studentId = userId;

            // If no sessionId provided, find the currently active session
            if (!sessionId) {
                const activeSession = await prisma.attendanceSession.findFirst({
                    where: {
                        isActive: true,
                        expiresAt: { gt: new Date() } // MUST be valid
                    },
                    orderBy: { createdAt: 'desc' }
                });

                if (!activeSession) {
                    // If no active session, find the latest session created today
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const latestSession = await prisma.attendanceSession.findFirst({
                        where: { createdAt: { gte: today } },
                        orderBy: { createdAt: 'desc' }
                    });

                    if (!latestSession) {
                        // AUTO-CREATE a general session for today if none exists
                        console.log('No session found. Auto-creating General Attendance session...');

                        // 1. Get or create a "General" subject
                        let generalSubject = await prisma.subject.findFirst({
                            where: { name: { contains: 'General', mode: 'insensitive' } }
                        });

                        if (!generalSubject) {
                            generalSubject = await prisma.subject.create({
                                data: { name: 'General Attendance', description: 'System generated daily attendance' }
                            });
                        }

                        // 2. Find any teacher or admin to "own" the session
                        const anyStaff = await prisma.user.findFirst({
                            where: { role: { in: ['TEACHER', 'ADMIN'] } }
                        });

                        if (!anyStaff) {
                            return res.status(500).json({ error: 'System error: No teacher/admin found to initialize attendance.' });
                        }

                        // 3. Create the session
                        const newSession = await prisma.attendanceSession.create({
                            data: {
                                subjectId: generalSubject.id,
                                teacherId: anyStaff.id,
                                code: '0000', // Auto-marks don't need codes, but DB requires it
                                expiresAt: new Date(new Date().setHours(23, 59, 59)),
                                isActive: true
                            }
                        });
                        sessionId = newSession.id;
                    } else {
                        sessionId = latestSession.id;
                    }
                } else {
                    sessionId = activeSession.id;
                }
            }

            // If no status provided, calculate based on time (Full Day if < 10:00 AM, else Half Day)
            if (!status) {
                const now = new Date();
                const checkInTime = now.getHours() + now.getMinutes() / 60;
                status = checkInTime > 10.0 ? 'HALF_DAY' : 'PRESENT';
                timestamp = now.toISOString();
            }
        }

        if (!studentId || !sessionId) {
            return res.status(400).json({ error: 'Missing studentId or sessionId' });
        }

        // ENFORCE: One marking per day across ALL sessions
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        // Check if student has attendance for any OTHER session today
        const existingRecord = await prisma.attendanceRecord.findFirst({
            where: {
                studentId,
                sessionId: { not: sessionId }, // Other sessions
                timestamp: {
                    gte: todayStart,
                    lte: todayEnd
                }
            }
        });

        if (existingRecord) {
            return res.status(400).json({
                error: `Student already has attendance marked for today in a different session.`
            });
        }

        const record = await prisma.attendanceRecord.upsert({
            where: {
                sessionId_studentId: {
                    sessionId,
                    studentId
                }
            },
            update: {
                status,
                timestamp: timestamp ? new Date(timestamp) : undefined
            },
            create: {
                sessionId,
                studentId,
                status,
                timestamp: timestamp ? new Date(timestamp) : undefined
            }
        });

        console.log(`Manual marking complete for ${studentId} with status ${status}`);
        res.json({
            message: userRole === 'STUDENT'
                ? `Attendance marked as ${status === 'PRESENT' ? 'Full Day' : 'Half Day'}`
                : `Attendance updated successfully for ${studentId}`,
            record
        });
    } catch (error) {
        console.error('Error in markManual:', error);
        res.status(500).json({ error: 'Failed to update attendance' });
    }
};

// Shared: Get all sessions for a month
export const getSessionsList = async (req: Request, res: Response) => {
    try {
        const { month, year } = req.query;
        const currentYear = year ? parseInt(year as string) : new Date().getFullYear();
        const currentMonth = month ? parseInt(month as string) : new Date().getMonth();

        const startDate = new Date(currentYear, currentMonth, 1);
        const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

        const sessions = await prisma.attendanceSession.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                subject: true,
                teacher: { select: { name: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
};
