import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Trash2, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { format } from 'date-fns';

interface Goal {
    id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    targetDate: string | null;
}

export const Goals = () => {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newGoal, setNewGoal] = useState({ title: '', description: '', targetDate: '' });

    const fetchGoals = async () => {
        try {
            const data = await studentService.getGoals();
            setGoals(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const handleCreateGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await studentService.createGoal(newGoal);
            setIsModalOpen(false);
            setNewGoal({ title: '', description: '', targetDate: '' });
            fetchGoals();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteGoal = async (id: string) => {
        try {
            setGoals(goals.filter(g => g.id !== id));
            await studentService.deleteGoal(id);
        } catch (error) {
            console.error(error);
            fetchGoals();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Academic Goals</h1>
                    <p className="text-gray-500">Set targets and track your long-term progress.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200"
                >
                    <Plus className="w-5 h-5" />
                    New Goal
                </button>
            </div>

            {isLoading ? (
                <div className="text-center py-20">Loading...</div>
            ) : goals.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                    <div className="inline-flex p-4 rounded-full bg-purple-50 text-purple-500 mb-4">
                        <Target className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-900">No goals set</h3>
                    <p className="text-gray-500 mt-2">What do you want to achieve this semester?</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {goals.map((goal) => (
                            <motion.div
                                key={goal.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all relative group"
                            >
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleDeleteGoal(goal.id)}
                                        className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-lg"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                                    <Target className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{goal.title}</h3>
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{goal.description || 'No description'}</p>

                                {goal.targetDate && (
                                    <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                                        <CalendarIcon className="w-4 h-4" />
                                        Target: {format(new Date(goal.targetDate), 'MMM d, yyyy')}
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6"
                        >
                            <h2 className="text-xl font-bold mb-6">Set a New Goal</h2>
                            <form onSubmit={handleCreateGoal} className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    value={newGoal.title}
                                    onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="Goal Title (e.g., Get A in Math)"
                                />
                                <textarea
                                    value={newGoal.description}
                                    onChange={e => setNewGoal({ ...newGoal, description: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                                    rows={3}
                                    placeholder="Details..."
                                />
                                <input
                                    type="date"
                                    value={newGoal.targetDate}
                                    onChange={e => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-xl outline-none"
                                />
                                <div className="flex justify-end gap-2 pt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                    <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-xl">Create Goal</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
