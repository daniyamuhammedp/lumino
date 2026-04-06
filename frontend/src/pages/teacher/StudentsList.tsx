import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, BookOpen, Calendar as CalendarIcon, User as UserIcon, X, Clock, Target, CheckCircle2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { teacherService } from '../../services/teacherService';
import { format } from 'date-fns';

interface Student {
    id: string;
    name: string;
    email: string;
    joinedAt: string;
    completedTasks: number;
}

export const StudentsList = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [studentDetails, setStudentDetails] = useState<any>(null);
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const data = await teacherService.getStudents();
                setStudents(data);
            } catch (error) {
                console.error("Failed to fetch students", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStudents();
    }, []);

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleViewDetails = async (id: string) => {
        setSelectedStudentId(id);
        setIsDetailLoading(true);
        try {
            const data = await teacherService.getStudentDetails(id);
            setStudentDetails(data);
        } catch (error) {
            console.error("Failed to fetch student details", error);
            alert("Failed to load student details");
            setSelectedStudentId(null);
        } finally {
            setIsDetailLoading(false);
        }
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">My Students</h1>
                        <p className="text-slate-500">View and manage student progress.</p>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none w-full md:w-64"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Progress</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredStudents.map((student) => (
                                        <motion.tr
                                            key={student.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="px-6 py-4 flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-900">{student.name}</p>
                                                    <p className="text-xs text-slate-400">ID: {student.id.slice(0, 6)}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-slate-600 text-sm">
                                                    <Mail className="w-4 h-4 text-slate-400" />
                                                    {student.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-slate-600 text-sm">
                                                    <CalendarIcon className="w-4 h-4 text-slate-400" />
                                                    {format(new Date(student.joinedAt), 'MMM d, yyyy')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <BookOpen className="w-4 h-4 text-purple-500" />
                                                    <span className="text-sm font-medium text-slate-700">{student.completedTasks} Tasks Done</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleViewDetails(student.id)}
                                                    className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {filteredStudents.length === 0 && (
                            <div className="p-8 text-center text-slate-500">
                                No students found via search.
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Student Detail Modal */}
            <AnimatePresence>
                {selectedStudentId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold text-xl">
                                        {studentDetails?.name?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900">{studentDetails?.name || 'Loading...'}</h2>
                                        <p className="text-sm text-slate-500">{studentDetails?.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setSelectedStudentId(null); setStudentDetails(null); }}
                                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                                >
                                    <X className="w-6 h-6 text-slate-400" />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-8">
                                {isDetailLoading ? (
                                    <div className="flex flex-col items-center justify-center py-20">
                                        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                                        <p className="text-slate-500">Fetching student profile...</p>
                                    </div>
                                ) : studentDetails ? (
                                    <div className="space-y-8">
                                        {/* Stats Row */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                                    <span className="text-sm font-bold text-emerald-700 uppercase tracking-wider">Completed Tasks</span>
                                                </div>
                                                <p className="text-2xl font-black text-emerald-900">{studentDetails.stats.tasksCompleted} / {studentDetails.stats.totalTasks}</p>
                                            </div>
                                            <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <Clock className="w-5 h-5 text-purple-600" />
                                                    <span className="text-sm font-bold text-purple-700 uppercase tracking-wider">Focus Time</span>
                                                </div>
                                                <p className="text-2xl font-black text-purple-900">{studentDetails.stats.totalFocusMinutes} Hours</p>
                                            </div>
                                            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <CalendarIcon className="w-5 h-5 text-indigo-600" />
                                                    <span className="text-sm font-bold text-indigo-700 uppercase tracking-wider">Join Date</span>
                                                </div>
                                                <p className="text-2xl font-black text-indigo-900">{format(new Date(studentDetails.createdAt), 'MMM d, yyyy')}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                            {/* Recent Tasks */}
                                            <div className="space-y-4">
                                                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                                    <BookOpen className="w-5 h-5 text-indigo-600" />
                                                    Recent Tasks
                                                </h3>
                                                <div className="space-y-3">
                                                    {studentDetails.tasks.length > 0 ? studentDetails.tasks.map((task: any) => (
                                                        <div key={task.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-bold text-slate-800 text-sm">{task.title}</p>
                                                                <p className="text-xs text-slate-500 mt-1">Due: {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No date'}</p>
                                                            </div>
                                                            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${task.status === 'DONE' ? 'bg-emerald-100 text-emerald-700' :
                                                                task.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-700' :
                                                                    'bg-amber-100 text-amber-700'
                                                                }`}>
                                                                {task.status}
                                                            </div>
                                                        </div>
                                                    )) : (
                                                        <p className="text-sm text-slate-400 italic">No tasks found</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Recent Attendance */}
                                            <div className="space-y-4">
                                                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                                    <UserIcon className="w-5 h-5 text-emerald-600" />
                                                    Recent Attendance
                                                </h3>
                                                <div className="space-y-3">
                                                    {studentDetails.attendanceRecords.length > 0 ? studentDetails.attendanceRecords.map((record: any) => (
                                                        <div key={record.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${record.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                                    }`}>
                                                                    {record.status === 'PRESENT' ? 'P' : 'H'}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-slate-800 text-sm truncate max-w-[120px]">{record.session.subject.name}</p>
                                                                    <p className="text-xs text-slate-500">{format(new Date(record.timestamp), 'MMM d, h:mm a')}</p>
                                                                </div>
                                                            </div>
                                                            <div className="text-xs font-medium text-slate-500">
                                                                {record.status === 'PRESENT' ? 'Full Day' : 'Half Day'}
                                                            </div>
                                                        </div>
                                                    )) : (
                                                        <p className="text-sm text-slate-400 italic">No attendance records found</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Goals Row */}
                                        <div className="space-y-4">
                                            <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                                <Target className="w-5 h-5 text-pink-600" />
                                                Education Goals
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {studentDetails.goals.length > 0 ? studentDetails.goals.map((goal: any) => (
                                                    <div key={goal.id} className="p-4 bg-pink-50/50 rounded-2xl border border-pink-100 flex items-center justify-between">
                                                        <div>
                                                            <p className="font-bold text-slate-800 text-sm">{goal.title}</p>
                                                            <p className="text-xs text-slate-500 mt-0.5">Deadline: {goal.targetDate ? format(new Date(goal.targetDate), 'MMM d, yyyy') : 'Indefinite'}</p>
                                                        </div>
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${goal.isCompleted ? 'bg-pink-500 border-pink-500 text-white' : 'border-pink-200'
                                                            }`}>
                                                            {goal.isCompleted && <CheckCircle2 className="w-4 h-4" />}
                                                        </div>
                                                    </div>
                                                )) : (
                                                    <p className="text-sm text-slate-400 italic">No personal goals set</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-20 text-slate-500">Failed to load student details.</div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
