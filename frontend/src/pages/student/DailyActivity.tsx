import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Clock, Activity, Coffee, Sun, Moon, BookOpen, CheckCircle2, Trophy } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { format, parseISO } from 'date-fns';

interface DailyActivity {
    id: string;
    activity: string;
    duration: string | null;
    startTime: string | null;
    type: 'ACTIVITY' | 'ROUTINE' | 'MILESTONE';
    status: string;
    date: string;
}

export const DailyActivity = () => {
    const [activities, setActivities] = useState<DailyActivity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [newActivity, setNewActivity] = useState<{
        activity: string;
        duration: string;
        date: string;
        startTime: string;
        type: 'ACTIVITY' | 'ROUTINE' | 'MILESTONE';
    }>({
        activity: '',
        duration: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        startTime: format(new Date(), 'HH:mm'),
        type: 'ACTIVITY'
    });

    const fetchActivities = async () => {
        try {
            const data = await studentService.getDailyActivities();
            setActivities(data);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const handleCreateActivity = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Combine date and startTime for the backend
            const startDateTime = newActivity.startTime
                ? `${newActivity.date}T${newActivity.startTime}:00`
                : null;

            await studentService.createDailyActivity({
                ...newActivity,
                startTime: startDateTime
            });
            setIsModalOpen(false);
            setNewActivity({
                activity: '',
                duration: '',
                date: format(new Date(), 'yyyy-MM-dd'),
                startTime: format(new Date(), 'HH:mm'),
                type: 'ACTIVITY'
            });
            fetchActivities();
        } catch (error) {
            console.error('Error creating activity:', error);
        }
    };

    const handleDeleteActivity = async (id: string) => {
        try {
            await studentService.deleteDailyActivity(id);
            setActivities(activities.filter(a => a.id !== id));
        } catch (error) {
            console.error('Error deleting activity:', error);
        }
    };

    const getIcon = (type: string, activity: string) => {
        const lower = activity.toLowerCase();
        if (lower.includes('wake') || lower.includes('get up') || lower.includes('start')) return <Sun className="w-5 h-5 text-orange-500" />;
        if (lower.includes('sleep') || lower.includes('bed')) return <Moon className="w-5 h-5 text-indigo-400" />;
        if (lower.includes('coffee') || lower.includes('breakfast') || lower.includes('lunch')) return <Coffee className="w-5 h-5 text-amber-600" />;

        switch (type) {
            case 'ROUTINE': return <Activity className="w-5 h-5 text-blue-500" />;
            case 'MILESTONE': return <Trophy className="w-5 h-5 text-yellow-500" />;
            default: return <BookOpen className="w-5 h-5 text-indigo-500" />;
        }
    };

    const filteredActivities = activities.filter(a =>
        format(parseISO(a.date), 'yyyy-MM-dd') === filterDate
    ).sort((a, b) => {
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return a.startTime.localeCompare(b.startTime);
    });

    const dailyProgress = filteredActivities.length > 0
        ? Math.round((filteredActivities.filter(a => a.status === 'COMPLETED').length / (filteredActivities.length || 1)) * 100)
        : 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Day</h1>
                    <p className="text-gray-500">Keep track of your habits, study time, and big wins.</p>
                </div>
                <div className="flex gap-3">
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                    >
                        <Plus className="w-5 h-5" />
                        Log Event
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stats Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Daily Progress</h3>
                        <div className="relative h-4 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${dailyProgress}%` }}
                                className="absolute top-0 left-0 h-full bg-indigo-600"
                            />
                        </div>
                        <p className="text-sm text-gray-500 font-medium">{dailyProgress}% of your intended routine completed</p>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-3xl text-white shadow-lg">
                        <div className="flex items-center gap-3 mb-4">
                            <Activity className="w-8 h-8" />
                            <h3 className="text-lg font-bold">Quick Insights</h3>
                        </div>
                        <ul className="space-y-3 text-indigo-100 text-sm">
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Track your wake-up time daily</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Log 30m of study to stay ahead</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Timeline View */}
                <div className="lg:col-span-2 space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : filteredActivities.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                            <div className="inline-flex p-4 rounded-full bg-indigo-50 text-indigo-500 mb-4">
                                <Sun className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-medium text-gray-900">Time to log your day!</h3>
                            <p className="text-gray-500 mt-2">Add your first habit or activity to see your progress.</p>
                        </div>
                    ) : (
                        <div className="relative pl-8 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                            {filteredActivities.map((activity, index) => (
                                <motion.div
                                    key={activity.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="relative bg-white p-5 rounded-2xl border border-gray-100 hover:border-indigo-200 transition-all shadow-sm hover:shadow-md group"
                                >
                                    {/* Timeline Dot */}
                                    <div className={`absolute -left-[29px] top-6 w-5 h-5 rounded-full border-4 border-white shadow-sm z-10 ${activity.type === 'MILESTONE' ? 'bg-yellow-500' :
                                        activity.type === 'ROUTINE' ? 'bg-blue-500' : 'bg-indigo-500'
                                        }`} />

                                    <div className="flex justify-between items-start">
                                        <div className="flex items-start gap-4">
                                            <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-indigo-50 transition-colors">
                                                {getIcon(activity.type, activity.activity)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-gray-900">{activity.activity}</h3>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${activity.type === 'MILESTONE' ? 'bg-yellow-100 text-yellow-700' :
                                                        activity.type === 'ROUTINE' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'
                                                        }`}>
                                                        {activity.type === 'ROUTINE' ? 'Routine Habit' :
                                                            activity.type === 'MILESTONE' ? 'Big Win' : 'Activity'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                                    {activity.startTime && (
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="w-3.5 h-3.5" />
                                                            {format(new Date(activity.startTime), 'h:mm a')}
                                                        </div>
                                                    )}
                                                    {activity.duration && (
                                                        <div className="flex items-center gap-1">
                                                            <Activity className="w-3.5 h-3.5" />
                                                            {activity.duration}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteActivity(activity.id)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Log Activity Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 bg-indigo-600 flex justify-between items-center text-white">
                                <h2 className="text-xl font-bold">Add to My Day</h2>
                                <Activity className="w-6 h-6 opacity-50" />
                            </div>
                            <form onSubmit={handleCreateActivity} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">What type of activity is this?</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {(['ROUTINE', 'ACTIVITY', 'MILESTONE'] as const).map(t => (
                                            <button
                                                key={t}
                                                type="button"
                                                onClick={() => setNewActivity({ ...newActivity, type: t })}
                                                className={`px-3 py-3 rounded-xl text-xs font-bold border-2 transition-all flex flex-col items-center gap-1 ${newActivity.type === t
                                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                                                    : 'border-gray-100 text-gray-400 hover:border-gray-200'
                                                    }`}
                                            >
                                                <span>{t === 'ROUTINE' ? '🏠 Habit' : t === 'MILESTONE' ? '🏆 Big Win' : '📝 Activity'}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">What did you do?</label>
                                    <input
                                        type="text"
                                        required
                                        value={newActivity.activity}
                                        onChange={(e) => setNewActivity({ ...newActivity, activity: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="e.g., Woke Up, Studied Physics, Gym..."
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                        <input
                                            type="time"
                                            required
                                            value={newActivity.startTime}
                                            onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Optional)</label>
                                        <input
                                            type="text"
                                            value={newActivity.duration}
                                            onChange={(e) => setNewActivity({ ...newActivity, duration: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="e.g., 2 hours"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={newActivity.date}
                                        onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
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
                                        className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold transition-colors"
                                    >
                                        Save Moment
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
