import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, Circle, Calendar as CalendarIcon, Upload, X, FileText } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { format } from 'date-fns';

interface Task {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'DONE' | 'SUBMITTED' | 'TODO';
    dueDate: string | null;
}

export const Tasks = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '' });
    const [submissionData, setSubmissionData] = useState({ content: '' });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchTasks = async () => {
        try {
            const data = await studentService.getTasks();
            setTasks(data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await studentService.createTask({
                ...newTask,
                status: 'PENDING'
            });
            setIsModalOpen(false);
            setNewTask({ title: '', description: '', dueDate: '' });
            fetchTasks();
        } catch (error) {
            console.error('Error creating task:', error);
        }
    };

    const toggleTaskStatus = async (task: Task) => {
        try {
            const newStatus = task.status === 'DONE' ? 'PENDING' : 'DONE';
            // Optimistic update
            setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
            await studentService.updateTask(task.id, { status: newStatus });
        } catch (error) {
            console.error('Error updating task:', error);
            fetchTasks(); // Revert on error
        }
    };

    const handleDeleteTask = async (id: string) => {
        try {
            // Optimistic update
            setTasks(tasks.filter(t => t.id !== id));
            await studentService.deleteTask(id);
        } catch (error) {
            console.error('Error deleting task:', error);
            fetchTasks();
        }
    };

    const handleSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!selectedTaskId) return;

            const formData = new FormData();
            formData.append('taskId', selectedTaskId);
            formData.append('content', submissionData.content);
            if (selectedFile) {
                formData.append('file', selectedFile);
            }

            await studentService.uploadSubmission(formData);

            setIsSubmitModalOpen(false);
            setSubmissionData({ content: '' });
            setSelectedFile(null);
            setSelectedTaskId(null);
            fetchTasks();
        } catch (error) {
            console.error('Error submitting task:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
                    <p className="text-gray-500">View and submit tasks assigned by your teachers.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                >
                    <Plus className="w-5 h-5" />
                    Personal Task
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            ) : tasks.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                    <div className="inline-flex p-4 rounded-full bg-indigo-50 text-indigo-500 mb-4">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-900">No assignments found</h3>
                    <p className="text-gray-500 mt-2">When a teacher assigns you a task, it will appear here.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    <AnimatePresence>
                        {tasks.map((task) => (
                            <motion.div
                                key={task.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`group flex items-center justify-between p-5 rounded-2xl border transition-all ${task.status === 'DONE' || task.status === 'SUBMITTED'
                                    ? 'bg-gray-50 border-gray-100'
                                    : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-md'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => toggleTaskStatus(task)}
                                        className={`transition-colors ${task.status === 'DONE' || task.status === 'SUBMITTED' ? 'text-green-500' : 'text-gray-300 hover:text-indigo-500'
                                            }`}
                                    >
                                        {task.status === 'DONE' || task.status === 'SUBMITTED' ? (
                                            <CheckCircle2 className="w-6 h-6" />
                                        ) : (
                                            <Circle className="w-6 h-6" />
                                        )}
                                    </button>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className={`font-semibold text-lg ${task.status === 'DONE' || task.status === 'SUBMITTED' ? 'text-gray-400 line-through' : 'text-gray-900'
                                                }`}>
                                                {task.title}
                                            </h3>
                                            {task.status === 'SUBMITTED' && (
                                                <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase">
                                                    Submitted
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                            {task.description && <p>{task.description}</p>}
                                            {task.dueDate && (
                                                <div className="flex items-center gap-1 text-xs bg-gray-100 px-2 py-1 rounded-md">
                                                    <CalendarIcon className="w-3 h-3" />
                                                    {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {(task.status === 'PENDING' || task.status === 'TODO') && (
                                        <button
                                            onClick={() => {
                                                setSelectedTaskId(task.id);
                                                setIsSubmitModalOpen(true);
                                            }}
                                            className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-semibold hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                        >
                                            Submit Project
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Submission Modal */}
            <AnimatePresence>
                {isSubmitModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 bg-indigo-600">
                                <h2 className="text-xl font-bold text-white">Submit Your Project</h2>
                                <p className="text-indigo-100 text-sm">Upload your work (PDF, DOC, DOCX, TXT)</p>
                            </div>
                            <form onSubmit={handleSubmission} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Project Notes</label>
                                    <textarea
                                        required
                                        value={submissionData.content}
                                        onChange={(e) => setSubmissionData({ ...submissionData, content: e.target.value })}
                                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                        rows={4}
                                        placeholder="Briefly describe your work..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload File</label>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                        className="hidden"
                                        accept=".pdf,.doc,.docx,.txt"
                                    />

                                    {!selectedFile ? (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-full py-8 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all text-gray-500"
                                        >
                                            <Upload className="w-8 h-8 text-indigo-500" />
                                            <span className="font-medium">Click to select file</span>
                                            <span className="text-xs">Maximum size: 5MB</span>
                                        </button>
                                    ) : (
                                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white rounded-lg shadow-sm">
                                                    <FileText className="w-6 h-6 text-indigo-600" />
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="font-medium text-gray-900 truncate max-w-[200px]">{selectedFile.name}</p>
                                                    <p className="text-xs text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedFile(null)}
                                                className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-all"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsSubmitModalOpen(false);
                                            setSelectedFile(null);
                                        }}
                                        className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!selectedFile}
                                        className={`px-6 py-2 rounded-xl font-medium transition-all ${selectedFile
                                                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                    >
                                        Submit Now
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-gray-900">Add New Task</h2>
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
                                        placeholder="What needs to be done?"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                    <textarea
                                        value={newTask.description}
                                        onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                        rows={3}
                                        placeholder="Add details..."
                                    />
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
                                        Create Task
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
