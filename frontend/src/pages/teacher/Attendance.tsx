import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Users, AlertCircle, CheckCircle2 } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import api from '../../api/axios';

export const TeacherAttendance = () => {
    const [subjects, setSubjects] = useState<any[]>([]);
    const [activeSession, setActiveSession] = useState<any>(null);
    const [records, setRecords] = useState<any[]>([]);
    const [formData, setFormData] = useState({ subjectId: '', duration: 15 });

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const response = await api.get('/subjects');
                setSubjects(response.data);
            } catch (error) {
                console.error('Failed to fetch subjects', error);
            }
        };
        fetchSubjects();
    }, []);

    const handleCreateSession = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = await attendanceService.createSession(formData.subjectId, formData.duration);
            setActiveSession(data.session);
            // Poll for records every 5 seconds
            const interval = setInterval(async () => {
                const updatedRecords = await attendanceService.getSessionRecords(data.session.id);
                setRecords(updatedRecords);
            }, 5000);

            // Auto-stop interval when session expires
            setTimeout(() => {
                clearInterval(interval);
                setActiveSession(null);
                setRecords([]);
            }, formData.duration * 60000);

        } catch (error) {
            console.error('Failed to create session', error);
        }
    };

    return (
        <div className="space-y-8 p-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Live Attendance</h1>
                    <p className="text-gray-500">Start a session and share the code with your students.</p>
                </div>
            </div>

            {!activeSession ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-xl bg-white p-8 rounded-3xl shadow-xl border border-gray-100"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                            <Clock className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold">New Attendance Session</h2>
                    </div>

                    <form onSubmit={handleCreateSession} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject / Class</label>
                            <select
                                required
                                value={formData.subjectId}
                                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            >
                                <option value="">Select a subject</option>
                                {subjects.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (Minutes)</label>
                            <input
                                type="number"
                                min="1"
                                max="120"
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
                        >
                            Start Live Session
                        </button>
                    </form>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="lg:col-span-1 bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden"
                    >
                        <div className="relative z-10 text-center">
                            <p className="text-indigo-100 text-sm font-medium uppercase tracking-widest mb-4">Sharing Code</p>
                            <h2 className="text-7xl font-black tracking-tighter mb-4">{activeSession.code}</h2>
                            <div className="flex items-center justify-center gap-2 text-indigo-200 bg-white/10 py-2 px-4 rounded-full backdrop-blur-sm inline-flex">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm font-bold">Expires in {formData.duration} mins</span>
                            </div>
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full"></div>
                    </motion.div>

                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Users className="w-6 h-6 text-indigo-600" />
                                Present Students ({records.length})
                            </h3>
                            {records.length > 0 && (
                                <span className="text-xs text-green-500 font-bold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Live updating...
                                </span>
                            )}
                        </div>

                        {records.length === 0 ? (
                            <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center">
                                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-400 font-medium">No students have checked in yet.</p>
                                <p className="text-xs text-gray-400 mt-1">Ask them to enter the code {activeSession.code}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <AnimatePresence>
                                    {records.map((record) => (
                                        <motion.div
                                            key={record.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4"
                                        >
                                            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                                                {record.student.name[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{record.student.name}</p>
                                                <p className="text-xs text-gray-400">{new Date(record.timestamp).toLocaleTimeString()}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
