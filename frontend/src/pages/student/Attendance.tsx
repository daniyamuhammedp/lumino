import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Calendar, CheckCircle2, AlertCircle, History, MapPin, X } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import { format } from 'date-fns';

export const StudentAttendance = () => {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        fetchData();
        // Refresh active sessions every 30 seconds
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const historyData = await attendanceService.getMyHistory();
            setHistory(historyData);
        } catch (error) {
            console.error('Failed to fetch attendance data', error);
        } finally {
            setLoading(false);
        }
    };



    const handleManualMark = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage(null);
        try {
            const response = await attendanceService.markManual('', '', ''); // Backend will auto-fill studentId and sessionId
            setMessage({ type: 'success', text: response.message || 'Attendance submitted successfully!' });

            setTimeout(() => {
                setIsManualModalOpen(false);
                setMessage(null);
                fetchData();
            }, 3000);
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to submit attendance'
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 p-6">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Student Attendance</h1>
                    <p className="text-gray-500">Track your daily presence and attendance history.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsManualModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
                    >
                        <Calendar className="w-5 h-5" />
                        Submit Daily Attendance
                    </button>
                </div>
            </header>

            {/* ... Quick Stats ... */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Same as before, no changes needed here */}
                {/* ... emerald stat ... */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Present</p>
                        <p className="text-2xl font-bold text-gray-900">{history.length} Days</p>
                    </div>
                </div>
                {/* ... indigo stat ... */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Latest Session</p>
                        <p className="text-2xl font-bold text-gray-900 truncate max-w-[150px]">
                            {history[0]?.session?.subject?.name || '---'}
                        </p>
                    </div>
                </div>
                {/* ... amber stat ... */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                        <History className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Attendance Status</p>
                        <p className="text-2xl font-bold text-gray-900">Active</p>
                    </div>
                </div>
            </div>

            {/* Personal History List */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
                        <History className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Your Presence History</h2>
                </div>

                <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
                    {loading ? (
                        <div className="p-20 text-center">
                            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading history records...</p>
                        </div>
                    ) : history.length === 0 ? (
                        <div className="p-20 text-center">
                            <Calendar className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                            <p className="text-gray-400 font-medium">No history records yet.</p>
                            <p className="text-sm text-gray-400 mt-2">Attend a class and mark your presence!</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {history.map((record, idx) => (
                                <motion.div
                                    key={record.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="p-6 hover:bg-slate-50/50 transition-colors flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${record.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                            <div className="flex flex-col items-center">
                                                <MapPin className="w-5 h-5" />
                                                <span className="text-[8px] font-bold">{record.status === 'PRESENT' ? 'FULL' : 'HALF'}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-lg">{record.session?.subject?.name || 'Attendance Session'}</p>
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <Clock className="w-3 h-3" />
                                                <span>{format(new Date(record.timestamp), 'EEEE, MMM d • h:mm a')}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${record.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {record.status === 'PRESENT' ? 'Full Day' : 'Half Day'}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </section>



            {/* Manual Attendance Modal */}
            <AnimatePresence>
                {isManualModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsManualModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900">Submit Attendance</h2>
                                        <p className="text-gray-500 text-sm">Mark your presence for today's session.</p>
                                    </div>
                                    <button onClick={() => setIsManualModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                        <X className="w-6 h-6 text-gray-400" />
                                    </button>
                                </div>

                                <div className="py-6 text-center">
                                    <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Calendar className="w-10 h-10 text-indigo-600" />
                                    </div>
                                    <p className="text-gray-600 font-medium">Click below to confirm your attendance for the current session.</p>
                                    <p className="text-xs text-gray-400 mt-2 italic px-8">Status (Full/Half Day) will be calculated automatically based on the current time.</p>
                                </div>

                                <form onSubmit={handleManualMark} className="space-y-6">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-30 transition-all flex items-center justify-center gap-3"
                                    >
                                        {submitting ? (
                                            <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <CheckCircle2 className="w-6 h-6" />
                                                Submit Now
                                            </>
                                        )}
                                    </button>
                                </form>

                                {message && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`mt-6 p-5 rounded-2xl flex items-center gap-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                            }`}
                                    >
                                        <div className={`p-2 rounded-lg ${message.type === 'success' ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                                            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                        </div>
                                        <p className="font-bold">{message.text}</p>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
