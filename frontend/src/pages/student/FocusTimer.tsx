import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Save, History, Clock } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { format } from 'date-fns';

export const FocusTimer = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes default
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<'FOCUS' | 'BREAK'>('FOCUS');
    const [sessions, setSessions] = useState<any[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const timerRef = useRef<any>(null);

    // Initial fetch of history
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await studentService.getSessions();
                setSessions(data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchHistory();
    }, []);

    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            clearInterval(timerRef.current);
            if (mode === 'FOCUS') {
                // Auto log session locally, user can save if they want, or auto-save
                handleSaveSession();
                alert("Focus session complete! Take a break.");
            }
        }
        return () => clearInterval(timerRef.current);
    }, [isActive, timeLeft]);

    const toggleTimer = async () => {
        if (!isActive && mode === 'FOCUS' && !currentSessionId) {
            try {
                const session = await studentService.logSession({
                    startTime: new Date().toISOString(),
                    duration: 0,
                });
                setCurrentSessionId(session.id);
                setSessions([session, ...sessions]);
            } catch (e) {
                console.error("Failed to start session:", e);
            }
        }
        setIsActive(!isActive);
    };

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(mode === 'FOCUS' ? 25 * 60 : 5 * 60);
        setCurrentSessionId(null);
    };

    const switchMode = (newMode: 'FOCUS' | 'BREAK') => {
        setMode(newMode);
        setIsActive(false);
        setTimeLeft(newMode === 'FOCUS' ? 25 * 60 : 5 * 60);
    };

    const handleSaveSession = async () => {
        if (!currentSessionId && mode === 'FOCUS') return;
        try {
            const actualDurationMinutes = Math.floor((25 * 60 - timeLeft) / 60);
            if (currentSessionId) {
                await studentService.updateSession(currentSessionId, {
                    endTime: new Date().toISOString(),
                    duration: actualDurationMinutes,
                });
                setSessions(sessions.map(s =>
                    s.id === currentSessionId
                        ? { ...s, duration: actualDurationMinutes, endTime: new Date().toISOString() }
                        : s
                ));
                setCurrentSessionId(null);
            } else {
                // Fallback for manual completion if session wasn't started properly
                const newSession = await studentService.logSession({
                    duration: actualDurationMinutes,
                    startTime: new Date().toISOString(),
                    endTime: new Date().toISOString(),
                });
                setSessions([newSession, ...sessions]);
            }
            if (timeLeft > 0) alert(`Session saved: ${actualDurationMinutes} minutes focus!`);
        } catch (error) {
            console.error(error);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = mode === 'FOCUS'
        ? ((25 * 60 - timeLeft) / (25 * 60)) * 100
        : ((5 * 60 - timeLeft) / (5 * 60)) * 100;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            {/* Left Side - Timer */}
            <div className="flex flex-col items-center justify-center bg-white rounded-3xl shadow-sm border border-gray-100 p-10 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-2 bg-gray-100">
                    <motion.div
                        className={`h-full ${mode === 'FOCUS' ? 'bg-pink-500' : 'bg-green-500'}`}
                        animate={{ width: `${progress}%` }}
                    />
                </div>

                <div className="flex gap-4 mb-10">
                    <button
                        onClick={() => switchMode('FOCUS')}
                        className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'FOCUS' ? 'bg-pink-100 text-pink-600' : 'text-gray-400 hover:bg-gray-50'
                            }`}
                    >
                        Focus
                    </button>
                    <button
                        onClick={() => switchMode('BREAK')}
                        className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'BREAK' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:bg-gray-50'
                            }`}
                    >
                        Short Break
                    </button>
                </div>

                <div className="relative mb-10">
                    {/* Ring Animation (Simplified for now) */}
                    <div className="w-64 h-64 rounded-full border-8 border-gray-50 flex items-center justify-center relative">
                        <h1 className="text-7xl font-mono font-bold text-gray-800 tracking-tighter">
                            {formatTime(timeLeft)}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <button
                        onClick={toggleTimer}
                        className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all hover:scale-105"
                    >
                        {isActive ? <Pause className="fill-current" /> : <Play className="fill-current ml-1" />}
                    </button>
                    <button
                        onClick={resetTimer}
                        className="w-12 h-12 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-all"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>
                    {isActive && mode === 'FOCUS' && (
                        <button
                            onClick={handleSaveSession}
                            className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-all animate-pulse"
                            title="Finish & Save"
                        >
                            <Save className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Right Side - History / Stats */}
            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-200 flex flex-col">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <History className="w-5 h-5 text-gray-500" />
                        Session History
                    </h2>
                    <span className="text-sm text-gray-500">{sessions.length} sessions total</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                    {sessions.length === 0 ? (
                        <p className="text-center text-gray-400 mt-10">No sessions logged yet.</p>
                    ) : (
                        sessions.map((session, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center text-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-pink-50 text-pink-500 rounded-lg">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Focus Session</p>
                                        <p className="text-gray-400">{format(new Date(session.startTime), 'MMM d, h:mm a')}</p>
                                    </div>
                                </div>
                                <span className="font-bold text-indigo-600">
                                    {session.id === currentSessionId ? (
                                        <span className="flex items-center gap-1 text-pink-500 text-xs">
                                            <span className="w-2 h-2 bg-pink-500 rounded-full animate-ping" />
                                            Focusing...
                                        </span>
                                    ) : (
                                        `${session.duration}m`
                                    )}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
