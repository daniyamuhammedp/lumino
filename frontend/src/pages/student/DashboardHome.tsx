import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Target, Calendar as CalendarIcon, ArrowUpRight, GraduationCap, Award, MessageSquare, UserCheck } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import { authService } from '../../services/authService';
import { studentService } from '../../services/studentService';
import { format } from 'date-fns';

const StatCard = ({ icon: Icon, label, value, color, delay, onClick }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        onClick={onClick}
        className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer hover:border-indigo-100' : ''}`}
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <h3 className="text-3xl font-bold text-gray-900 mt-2">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
        </div>
    </motion.div>
);

export const DashboardHome = () => {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();
    const [stats, setStats] = useState({
        tasks: 0,
        goals: 0,
        events: 0,
        focusMinutes: 120
    });
    const [recentGrades, setRecentGrades] = useState<any[]>([]);
    const [activeSessions, setActiveSessions] = useState<any[]>([]);
    const [attendanceCode, setAttendanceCode] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCheckingIn, setIsCheckingIn] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [tasks, goals, events, grades] = await Promise.all([
                    studentService.getTasks(),
                    studentService.getGoals(),
                    studentService.getEvents(),
                    studentService.getGrades()
                ]);

                setStats({
                    tasks: tasks.filter((t: any) => t.status !== 'DONE' && t.status !== 'SUBMITTED').length,
                    goals: goals.length,
                    events: events.length,
                    focusMinutes: 120
                });
                setRecentGrades(grades);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };
        const fetchAttendance = async () => {
            try {
                const sessions = await attendanceService.getActiveSessions();
                setActiveSessions(sessions);
            } catch (error) {
                console.error("Failed to fetch attendance sessions", error);
            }
        };

        fetchDashboardData();
        fetchAttendance();

        // Poll for attendance every minute
        const interval = setInterval(fetchAttendance, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleCheckIn = async (sessionId: string) => {
        if (!attendanceCode) return;
        setIsCheckingIn(true);
        try {
            await attendanceService.checkIn(sessionId, attendanceCode);
            setAttendanceCode('');
            const updated = await attendanceService.getActiveSessions();
            setActiveSessions(updated);
            alert('Attendance marked successfully!');
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to check in');
        } finally {
            setIsCheckingIn(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-3xl bg-indigo-600 text-white p-10 shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-4xl font-bold mb-4">Welcome back, {user?.name || 'Student'}! </h1>
                    <p className="text-indigo-100 text-lg max-w-2xl">
                        You have <span className="font-bold text-white">{stats.tasks} pending tasks</span> and <span className="font-bold text-white">{stats.events} upcoming events</span> today.
                        Ready to make this day productive?
                    </p>
                    
                </div>

                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-purple-500 opacity-20 rounded-full blur-3xl"></div>
            </div>

            {/* Attendance Check-in Section */}
            {activeSessions.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <UserCheck className="w-6 h-6 text-emerald-600" />
                        Live Class Attendance
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeSessions.map((session) => (
                            <motion.div
                                key={session.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex flex-col md:flex-row items-center gap-6"
                            >
                                <div className="flex-1">
                                    <h3 className="font-bold text-emerald-900 text-lg uppercase tracking-tight">{session.subject.name}</h3>
                                    <p className="text-emerald-700 text-sm">Instructor: <span className="font-bold">{session.teacher.name}</span></p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        maxLength={4}
                                        placeholder="CODE"
                                        value={attendanceCode}
                                        onChange={(e) => setAttendanceCode(e.target.value)}
                                        className="w-24 text-center py-3 rounded-xl border-2 border-emerald-200 focus:border-emerald-500 outline-none font-black text-xl tracking-widest uppercase"
                                    />
                                    <button
                                        disabled={isCheckingIn || !attendanceCode}
                                        onClick={() => handleCheckIn(session.id)}
                                        className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-emerald-200"
                                    >
                                        {isCheckingIn ? '...' : 'Check-In'}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={CheckCircle2}
                    label="Active Tasks"
                    value={stats.tasks}
                    color="bg-blue-500"
                    delay={0.1}
                    onClick={() => navigate('/student/tasks')}
                />
                <StatCard
                    icon={Target}
                    label="Goals"
                    value={stats.goals}
                    color="bg-purple-500"
                    delay={0.2}
                    onClick={() => navigate('/student/goals')}
                />
                <StatCard
                    icon={Clock}
                    label="Focus Time"
                    value={`${stats.focusMinutes}m`}
                    color="bg-pink-500"
                    delay={0.3}
                    onClick={() => navigate('/student/timer')}
                />
                <StatCard
                    icon={CalendarIcon}
                    label="Upcoming"
                    value={stats.events}
                    color="bg-orange-500"
                    delay={0.4}
                    onClick={() => navigate('/student/calendar')}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Grades Section */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <GraduationCap className="w-7 h-7 text-indigo-600" />
                            Recent Grades
                        </h2>
                    </div>

                    {isLoading ? (
                        <div className="flex gap-4 overflow-x-auto pb-4">
                            {[1, 2].map((_, i) => (
                                <div key={i} className="min-w-[300px] h-48 bg-white rounded-2xl border border-gray-100 animate-pulse" />
                            ))}
                        </div>
                    ) : recentGrades.length === 0 ? (
                        <div className="bg-white p-10 rounded-3xl border border-dashed border-gray-200 text-center">
                            <h3 className="text-gray-400 font-medium">No graded submissions yet</h3>
                            <p className="text-sm text-gray-400 mt-1">Submit your assignments to see feedback here!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <AnimatePresence>
                                {recentGrades.map((grade, index) => (
                                    <motion.div
                                        key={grade.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative"
                                    >
                                        <div className="absolute top-0 right-0 p-4">
                                            <div className="bg-indigo-50 text-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl shadow-sm border border-indigo-100">
                                                {grade.grade}
                                            </div>
                                        </div>

                                        <div className="flex flex-col h-full">
                                            <div className="mb-4">
                                                <div className="flex items-center gap-2 text-indigo-600 mb-1">
                                                    <Award className="w-4 h-4" />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Graded Result</span>
                                                </div>
                                                <h3 className="font-bold text-gray-900 text-lg pr-12 line-clamp-1">{grade.task.title}</h3>
                                                <p className="text-xs text-gray-400 mt-1">{format(new Date(grade.submittedAt), 'MMM d, yyyy')}</p>
                                            </div>

                                            {grade.feedback && (
                                                <div className="mt-auto pt-4 border-t border-gray-50">
                                                    <div className="flex items-start gap-2 text-sm text-gray-600 italic bg-gray-50 p-3 rounded-xl border border-gray-100">
                                                        <MessageSquare className="w-4 h-4 mt-0.5 text-indigo-400 shrink-0" />
                                                        <p className="line-clamp-2">"{grade.feedback}"</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                {/* Pro Tips Side Column */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-3xl shadow-lg p-8 flex flex-col items-center text-center relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                                <Target className="w-8 h-8" />
                            </div>
                            <h2 className="text-2xl font-bold mb-3">Goal of the Day</h2>
                            <p className="text-indigo-100 text-sm mb-6">"Consistency is better than perfection. Log your activity every day to stay on track."</p>
                            <button
                                onClick={() => navigate('/student/goals')}
                                className="w-full py-3 bg-white text-indigo-600 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                            >
                                View Your Goals
                            </button>
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full"></div>
                        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};
