import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, User, Calendar as CalendarIcon, Tag, Search, Filter, FileText, ClipboardCheck, ExternalLink } from 'lucide-react';
import { teacherService } from '../../services/teacherService';
import { format } from 'date-fns';

interface Task {
    id: string;
    title: string;
    description: string;
    status: string;
    dueDate: string | null;
    user: {
        name: string;
        email: string;
    } | null;
}

interface Student {
    id: string;
    name: string;
    email: string;
}

interface Submission {
    id: string;
    taskId: string;
    content: string;
    fileUrl: string;
    grade: string | null;
    feedback: string | null;
    submittedAt: string;
    student: {
        name: string;
        email: string;
    };
    task: {
        title: string;
    };
}

export const TeacherTasks = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [gradingData, setGradingData] = useState({ grade: '', feedback: '' });
    const [activeTab, setActiveTab] = useState<'assignments' | 'submissions'>('assignments');
    const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '', studentId: '' });

    const fetchData = async () => {
        try {
            const [tasksData, studentsData, submissionsData] = await Promise.all([
                teacherService.getTasks(),
                teacherService.getStudents(),
                teacherService.getSubmissions()
            ]);
            setTasks(tasksData);
            setStudents(studentsData);
            setSubmissions(submissionsData);
        } catch (error) {
            console.error('Error fetching teacher data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await teacherService.createTask(newTask);
            setIsModalOpen(false);
            setNewTask({ title: '', description: '', dueDate: '', studentId: '' });
            fetchData();
        } catch (error) {
            console.error('Error creating task:', error);
        }
    };

    const handleGradeSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!selectedSubmission) return;
            await teacherService.gradeSubmission(selectedSubmission.id, gradingData);
            setIsGradeModalOpen(false);
            setSelectedSubmission(null);
            setGradingData({ grade: '', feedback: '' });
            fetchData();
        } catch (error) {
            console.error('Error grading submission:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
                    <p className="text-gray-500">Track assignments and grade student submissions.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                >
                    <Plus className="w-5 h-5" />
                    New Assignment
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-100">
                <button
                    onClick={() => setActiveTab('assignments')}
                    className={`px-4 py-2 font-medium transition-all relative ${activeTab === 'assignments' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                >
                    All Assignments
                    {activeTab === 'assignments' && (
                        <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('submissions')}
                    className={`px-4 py-2 font-medium transition-all relative ${activeTab === 'submissions' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                >
                    Submissions
                    {submissions.filter(s => !s.grade).length > 0 && (
                        <span className="ml-2 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                            {submissions.filter(s => !s.grade).length}
                        </span>
                    )}
                    {activeTab === 'submissions' && (
                        <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                    )}
                </button>
            </div>

            {activeTab === 'assignments' ? (
                <>
                    <div className="flex gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search tasks or students..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all border-transparent focus:border-indigo-500"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors">
                            <Filter className="w-4 h-4" />
                            Filter
                        </button>
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                            <div className="inline-flex p-4 rounded-full bg-indigo-50 text-indigo-500 mb-4">
                                <Tag className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-medium text-gray-900">No tasks assigned yet</h3>
                            <p className="text-gray-500 mt-2">Start assigning work to your students!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {tasks.map((task) => (
                                    <motion.div
                                        key={task.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-white p-5 rounded-3xl border border-gray-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden"
                                    >
                                        <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110 ${task.status === 'DONE' || task.status === 'SUBMITTED' ? 'bg-green-500' : 'bg-indigo-500'
                                            }`} />

                                        <div className="flex justify-between items-start mb-4">
                                            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                                                task.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-indigo-100 text-indigo-700'
                                                }`}>
                                                {task.status}
                                            </div>
                                            <span className="text-xs text-gray-400 font-medium">
                                                ID: {task.id.slice(0, 8)}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-bold text-gray-900 mb-2">{task.title}</h3>
                                        {task.description && <p className="text-gray-500 text-sm line-clamp-2 mb-4">{task.description}</p>}

                                        <div className="space-y-3 pt-4 border-t border-gray-50">
                                            <div className="flex items-center gap-2 text-sm">
                                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                                    <User className="w-4 h-4 text-gray-500" />
                                                </div>
                                                <div>
                                                    <p className="text-gray-400 text-xs">Assigned to</p>
                                                    <p className="font-semibold text-gray-900">{task.user?.name || 'Unassigned'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <CalendarIcon className="w-4 h-4" />
                                                <span>Due: {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : 'No deadline'}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </>
            ) : (
                <div className="grid gap-4">
                    {submissions.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                            <div className="inline-flex p-4 rounded-full bg-orange-50 text-orange-500 mb-4">
                                <FileText className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-medium text-gray-900">No submissions yet</h3>
                            <p className="text-gray-500 mt-2">Projects turned in by students will appear here.</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Project</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Submitted At</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Grade</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {submissions.map((sub) => (
                                        <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                                                        {sub.student.name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{sub.student.name}</p>
                                                        <p className="text-xs text-gray-400">{sub.student.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-gray-900 font-medium">{sub.task.title}</p>
                                                {sub.fileUrl ? (
                                                    <a
                                                        href={`http://localhost:3001${sub.fileUrl}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-indigo-600 flex items-center gap-1 hover:underline group/link"
                                                    >
                                                        <FileText className="w-3 h-3" />
                                                        <span>{sub.fileUrl.split('/').pop()}</span>
                                                        <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                                                    </a>
                                                ) : (
                                                    <p className="text-xs text-gray-400 flex items-center gap-1">
                                                        <FileText className="w-3 h-3" /> No file attached
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {format(new Date(sub.submittedAt), 'MMM d, h:mm a')}
                                            </td>
                                            <td className="px-6 py-4">
                                                {sub.grade ? (
                                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">
                                                        Grade: {sub.grade}
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-bold">
                                                        Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedSubmission(sub);
                                                        setGradingData({ grade: sub.grade || '', feedback: sub.feedback || '' });
                                                        setIsGradeModalOpen(true);
                                                    }}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                >
                                                    <ClipboardCheck className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Create Task Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 bg-indigo-600">
                                <h2 className="text-xl font-bold text-white">New Assignment</h2>
                                <p className="text-indigo-100 text-sm">Create work for your students</p>
                            </div>
                            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={newTask.title}
                                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        placeholder="e.g., Final Research Project"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                                        <select
                                            required
                                            value={newTask.studentId}
                                            onChange={(e) => setNewTask({ ...newTask, studentId: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        >
                                            <option value="">Select Student</option>
                                            {students.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                        <input
                                            type="date"
                                            value={newTask.dueDate}
                                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                    <textarea
                                        value={newTask.description}
                                        onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                        rows={3}
                                        placeholder="Add instructions..."
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium transition-colors"
                                    >
                                        Assign Task
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Grade Modal */}
            <AnimatePresence>
                {isGradeModalOpen && selectedSubmission && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 bg-indigo-600 flex justify-between items-center text-white">
                                <div>
                                    <h2 className="text-xl font-bold">Grade Submission</h2>
                                    <p className="text-indigo-100 text-sm">Reviewing: {selectedSubmission.task.title}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">{selectedSubmission.student.name}</p>
                                    <p className="text-xs text-indigo-200">{selectedSubmission.student.email}</p>
                                </div>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">Submission Details</h3>
                                    <div className="p-4 bg-gray-50 rounded-2xl space-y-4">
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">CONTENT / NOTES</p>
                                            <p className="text-gray-700 whitespace-pre-wrap mt-1">{selectedSubmission.content}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">ATTACHMENT</p>
                                            <div className="flex items-center justify-between mt-1 p-2 bg-white rounded-lg border border-gray-100">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-red-500" />
                                                    <span className="text-sm text-gray-600 truncate max-w-[150px]">{selectedSubmission.fileUrl?.split('/').pop() || 'No file'}</span>
                                                </div>
                                                {selectedSubmission.fileUrl && (
                                                    <a
                                                        href={`http://localhost:3001${selectedSubmission.fileUrl}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-600 p-1 hover:bg-indigo-50 rounded transition-colors"
                                                        title="Open document"
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <form onSubmit={handleGradeSubmission} className="space-y-4">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">Grading & Feedback</h3>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">GRADE (A, B, C, or 1-100)</label>
                                        <input
                                            type="text"
                                            required
                                            value={gradingData.grade}
                                            onChange={(e) => setGradingData({ ...gradingData, grade: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="Enter grade..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">FEEDBACK</label>
                                        <textarea
                                            value={gradingData.feedback}
                                            onChange={(e) => setGradingData({ ...gradingData, feedback: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                            rows={4}
                                            placeholder="Write constructive feedback..."
                                        />
                                    </div>
                                    <div className="flex justify-end gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsGradeModalOpen(false)}
                                            className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-xl"
                                        >
                                            Close
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold"
                                        >
                                            Save Grade
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
