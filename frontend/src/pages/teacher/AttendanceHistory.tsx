import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getMonth, getYear, addMonths, subMonths } from 'date-fns';

const StatusIndicator = ({ record, isActiveDay }: { record: any, isActiveDay: boolean }) => {
    if (!record) {
        if (!isActiveDay) return (
            <div className="w-1 h-1 rounded-full bg-slate-200 mx-auto" />
        );

        return (
            <div className="group relative">
                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-200" title="Absent" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                    Absent
                </div>
            </div>
        );
    }

    const timeStr = record.timestamp ? format(new Date(record.timestamp), 'h:mm a') : 'No time';

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PRESENT': return 'bg-emerald-500 shadow-emerald-200';
            case 'HALF_DAY': return 'bg-amber-500 shadow-amber-200';
            case 'LEAVE': return 'bg-indigo-500 shadow-indigo-200';
            default: return 'bg-rose-500 shadow-rose-200';
        }
    };

    return (
        <div className="group relative">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(record.status)} shadow-sm`} />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-[10px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 flex flex-col items-center gap-1 shadow-xl">
                <span className="font-bold border-b border-white/20 pb-1 w-full text-center">
                    {record.status === 'PRESENT' ? 'Full Day' : record.status === 'HALF_DAY' ? 'Half Day' : record.status}
                </span>
                <span className="opacity-90">{timeStr}</span>
                {record.subject && <span className="opacity-70 text-[8px] uppercase tracking-tighter">{record.subject}</span>}
            </div>
        </div>
    );
};

export const AttendanceHistory = () => {
    // ... rest of component stays similar but update day mapping ...
    const [currentDate, setCurrentDate] = useState(new Date());
    const [historyData, setHistoryData] = useState<any[]>([]);
    const [activeDays, setActiveDays] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const data = await attendanceService.getHistory(
                getMonth(currentDate),
                getYear(currentDate)
            );
            setHistoryData(data.history || []);
            setActiveDays(data.activeDays || []);
        } catch (error) {
            console.error('Failed to fetch history', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [currentDate]);

    const daysInMonth = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate)
    });

    const getRecordForDay = (studentRecords: any[], day: Date) => {
        return studentRecords.find(r => isSameDay(new Date(r.date), day));
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    const filteredHistory = historyData.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Attendance History</h1>
                    <p className="text-gray-500">Monthly overview of student attendance.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                        <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                            <ChevronLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="flex items-center gap-2 px-4 border-x border-gray-100">
                            <CalendarIcon className="w-5 h-5 text-indigo-600" />
                            <span className="font-bold text-gray-900 min-w-[140px] text-center">
                                {format(currentDate, 'MMMM yyyy')}
                            </span>
                        </div>
                        <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                            <ChevronRight className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Month Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-emerald-50 to-white p-6 rounded-3xl border border-emerald-100 shadow-sm">
                    <p className="text-sm font-medium text-emerald-600 uppercase tracking-wider">Avg. Full Attendance</p>
                    <div className="flex items-end gap-2 mt-2">
                        <h3 className="text-3xl font-black text-emerald-700">
                            {historyData.length > 0 ? (historyData.reduce((acc, s) => acc + s.records.filter((r: any) => r.status === 'PRESENT').length, 0) / historyData.length).toFixed(1) : 0}
                        </h3>
                        <span className="text-emerald-500 font-bold mb-1">days/student</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-white p-6 rounded-3xl border border-amber-100 shadow-sm">
                    <p className="text-sm font-medium text-amber-600 uppercase tracking-wider">Total Half Days</p>
                    <div className="flex items-end gap-2 mt-2">
                        <h3 className="text-3xl font-black text-amber-700">
                            {historyData.reduce((acc, s) => acc + s.records.filter((r: any) => r.status === 'HALF_DAY').length, 0)}
                        </h3>
                        <span className="text-amber-500 font-bold mb-1">records</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-rose-50 to-white p-6 rounded-3xl border border-rose-100 shadow-sm">
                    <p className="text-sm font-medium text-rose-600 uppercase tracking-wider">Total Absent</p>
                    <div className="flex items-end gap-2 mt-2">
                        <h3 className="text-3xl font-black text-rose-700">
                            {loading ? '...' : historyData.reduce((acc, student) => {
                                const attendedCount = student.records.length;
                                return acc + Math.max(0, activeDays.length - attendedCount);
                            }, 0)}
                        </h3>
                        <span className="text-rose-500 font-bold mb-1">instances</span>
                    </div>
                </div>
            </div>

            {/* Legend & Search */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 flex flex-wrap items-center gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                        <span className="text-sm font-medium text-gray-600">Full Day (9:30 - 10:00)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                        <span className="text-sm font-medium text-gray-600">Half Day (After 10:00)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-rose-500"></div>
                        <span className="text-sm font-medium text-gray-600">Absent / Not Checked</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-indigo-500"></div>
                        <span className="text-sm font-medium text-gray-600">Leave</span>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-6 py-4 rounded-3xl border border-gray-100 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                </div>
            </div>

            {/* Attendance Matrix */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="sticky left-0 z-10 bg-gray-50/50 px-6 py-4 text-left font-bold text-gray-500 uppercase border-b border-gray-100 min-w-[220px]">
                                    Student Name
                                </th>
                                {daysInMonth.map(day => {
                                    const dateStr = format(day, 'yyyy-MM-dd');
                                    const isActive = activeDays.includes(dateStr);
                                    return (
                                        <th key={day.toString()} className={`px-1 py-4 text-center font-bold uppercase border-b border-gray-100 min-w-[40px] ${isActive ? 'bg-indigo-50/30' : 'text-gray-500'}`}>
                                            <div className="flex flex-col items-center">
                                                <span className="text-[10px] opacity-60">{format(day, 'EEE')}</span>
                                                <span className={`text-gray-900 mt-1 ${isActive ? 'text-indigo-600 font-black' : ''}`}>{format(day, 'd')}</span>
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={daysInMonth.length + 1} className="px-6 py-20 text-center">
                                        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                        <p className="text-gray-500">Loading history data...</p>
                                    </td>
                                </tr>
                            ) : filteredHistory.length === 0 ? (
                                <tr>
                                    <td colSpan={daysInMonth.length + 1} className="px-6 py-20 text-center">
                                        <p className="text-gray-500">No student records found.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredHistory.map((student, idx) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={student.id}
                                        className="hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="sticky left-0 z-10 bg-white px-6 py-4 border-r border-gray-50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                                                    {student.name[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 truncate max-w-[150px]">{student.name}</p>
                                                    <p className="text-[10px] text-gray-400 truncate max-w-[150px]">{student.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        {daysInMonth.map(day => {
                                            const dateStr = format(day, 'yyyy-MM-dd');
                                            const isActive = activeDays.includes(dateStr);
                                            return (
                                                <td
                                                    key={day.toString()}
                                                    className={`px-1 py-4 group ${isActive ? 'bg-indigo-50/10' : ''}`}
                                                >
                                                    <div className="flex justify-center group-hover:scale-110 transition-transform">
                                                        <StatusIndicator
                                                            record={getRecordForDay(student.records, day)}
                                                            isActiveDay={isActive}
                                                        />
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
