import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, Clock, CheckCircle2, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { teacherService } from '../../services/teacherService';
import { attendanceService } from '../../services/attendanceService';

const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
        </div>
    </motion.div>
);

export const TeacherDashboardHome = () => {
    const user = authService.getCurrentUser();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalStudents: 0,
        activeTasks: 0,
    });
    const [recentAttendance, setRecentAttendance] = useState<any[]>([]);
    const [todayAttendanceCount, setTodayAttendanceCount] = useState(0);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const [students, attendance] = await Promise.all([
                    teacherService.getStudents(),
                    attendanceService.getHistory(new Date().getMonth(), new Date().getFullYear())
                ]);

                setStats({
                    totalStudents: students.length,
                    activeTasks: students.reduce((acc: any, curr: any) => acc + (curr.completedTasks || 0), 0)
                });

                // Calculate today's attendance from history
                const today = new Date().toDateString();
                const allTodayRecords = attendance.history.flatMap((s: any) =>
                    s.records.filter((r: any) => new Date(r.date).toDateString() === today)
                );

                // For the "Recent Activity" table, we need more detail than just statuses
                // We'll flatten them and add student names
                const flattenedRecent = attendance.history.flatMap((student: any) =>
                    student.records
                        .filter((r: any) => new Date(r.date).toDateString() === today)
                        .map((r: any) => ({
                            ...r,
                            student: { name: student.name, email: student.email }
                        }))
                ).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

                setTodayAttendanceCount(allTodayRecords.length);
                setRecentAttendance(flattenedRecent);

            } catch (error) {
                console.error("Failed to fetch teacher dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-3xl bg-emerald-600 text-white p-10 shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-4xl font-bold mb-4">Good Morning, {user?.name || 'Teacher'}! </h1>
                    <p className="text-emerald-50 text-lg max-w-2xl">
                        You have <span className="font-bold text-white">{stats.totalStudents} students</span> under your guidance.
                        Let's check on their progress.
                    </p>
                </div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-teal-800 opacity-20 rounded-full blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    icon={Users}
                    label="Total Students"
                    value={stats.totalStudents}
                    color="bg-blue-500"
                />
                <StatCard
                    icon={BookOpen}
                    label="Tasks Completed"
                    value={stats.activeTasks}
                    color="bg-purple-500"
                />
                <StatCard
                    icon={Clock}
                    label="Upcoming Deadlines"
                    value="4"
                    color="bg-orange-500"
                />
                <StatCard
                    icon={CheckCircle2}
                    label="Today's Attendance"
                    value={loading ? "..." : todayAttendanceCount}
                    color="bg-emerald-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Attendance Activity */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                                <History className="w-5 h-5" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Recent Attendance</h2>
                        </div>
                        <Link to="/teacher/attendance-history" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
                            View All History
                        </Link>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="py-10 text-center text-slate-400">Loading recent logs...</div>
                        ) : recentAttendance.length === 0 ? (
                            <div className="py-10 text-center text-slate-400 border-2 border-dashed border-slate-50 rounded-2xl">
                                No attendance marked today yet.
                            </div>
                        ) : (
                            recentAttendance.slice(0, 5).map((record: any) => (
                                <div key={record.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
                                            {record.student.name[0]}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">{record.student.name}</p>
                                            <p className="text-xs text-slate-500">{record.subject} • {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${record.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                        }`}>
                                        {record.status === 'PRESENT' ? 'Full Day' : 'Half Day'}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Info Box */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-lg font-bold mb-2">Efficiency Tip</h3>
                            <p className="text-emerald-50 text-sm">
                                Check the "Attendance History" weekly to stay on top of student consistency and milestones.
                            </p>
                        </div>
                        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};
