import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Plus, Clock, Trash2, Target } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isAfter, startOfDay } from 'date-fns';

interface Event {
    id: string;
    title: string;
    description: string;
    startDate: string; // ISO string
    endDate: string;
}

interface Goal {
    id: string;
    title: string;
    description: string;
    targetDate: string | null;
    createdAt: string;
    isCompleted: boolean;
}

export const Calendar = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({ title: '', description: '', startDate: '', endDate: '' });

    const fetchData = async () => {
        try {
            const [eventsData, goalsData] = await Promise.all([
                studentService.getEvents(),
                studentService.getGoals()
            ]);
            setEvents(eventsData);
            setGoals(goalsData);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await studentService.createEvent(newEvent);
            setIsModalOpen(false);
            setNewEvent({ title: '', description: '', startDate: '', endDate: '' });
            fetchData();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteEvent = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent clicking day
        try {
            setEvents(events.filter(ev => ev.id !== id));
            await studentService.deleteEvent(id);
        } catch (error) {
            console.error(error);
            fetchData();
        }
    };

    // Calendar Grid Logic
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Fill start padding
    const startPadding = Array(monthStart.getDay()).fill(null);

    const upcomingEvents = events
        .filter(ev => isAfter(new Date(ev.startDate), startOfDay(new Date())) || isSameDay(new Date(ev.startDate), new Date()))
        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    const upcomingGoals = goals
        .filter(g => g.targetDate && (isAfter(new Date(g.targetDate), startOfDay(new Date())) || isSameDay(new Date(g.targetDate), new Date())))
        .sort((a, b) => new Date(a.targetDate!).getTime() - new Date(b.targetDate!).getTime());

    const combinedUpcoming = [
        ...upcomingEvents.map(ev => ({ ...ev, type: 'event' as const, date: new Date(ev.startDate) })),
        ...upcomingGoals.map(g => ({ ...g, type: 'goal' as const, date: new Date(g.targetDate!) }))
    ].sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 5);

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Schedule</h1>
                    <p className="text-gray-500">Upcoming events and deadlines.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors shadow-lg shadow-orange-200"
                >
                    <Plus className="w-5 h-5" />
                    Add Event
                </button>
            </div>

            <div className="flex-1 flex gap-8">
                {/* Calendar Grid */}
                <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">{format(currentDate, 'MMMM yyyy')}</h2>
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-gray-100 rounded-lg text-sm">Prev</button>
                            <button onClick={() => setCurrentDate(new Date())} className="p-2 hover:bg-gray-100 rounded-lg text-sm font-medium text-orange-600">Today</button>
                            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-gray-100 rounded-lg text-sm">Next</button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-px bg-gray-100 rounded-xl overflow-hidden border border-gray-100">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="bg-gray-50 p-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}

                        {startPadding.map((_, i) => <div key={`pad-${i}`} className="bg-white" />)}

                        {daysInMonth.map(day => {
                            const dayEvents = events.filter(ev => isSameDay(new Date(ev.startDate), day));
                            const dayGoals = goals.filter(g => g.targetDate && isSameDay(new Date(g.targetDate), day));
                            const isToday = isSameDay(day, new Date());

                            return (
                                <div key={day.toISOString()} className={`bg-white min-h-[100px] p-2 hover:bg-gray-50 transition-colors cursor-pointer relative group ${isToday ? 'bg-orange-50/30' : ''}`}>
                                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-orange-600 text-white' : 'text-gray-700'}`}>
                                        {format(day, 'd')}
                                    </span>

                                    <div className="mt-2 space-y-1">
                                        {dayEvents.map(ev => (
                                            <div key={ev.id} className="text-xs bg-orange-100 text-orange-700 px-1 py-0.5 rounded truncate group/evt relative">
                                                {ev.title}
                                                <button
                                                    onClick={(e) => handleDeleteEvent(ev.id, e)}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-orange-200 rounded-md opacity-0 group-hover/evt:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 className="w-3 h-3 text-orange-600" />
                                                </button>
                                            </div>
                                        ))}
                                        {dayGoals.map(goal => (
                                            <div key={goal.id} className="text-xs bg-purple-100 text-purple-700 px-1 py-0.5 rounded truncate flex items-center gap-1">
                                                <Target className="w-2.5 h-2.5" />
                                                {goal.title}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Sidebar (Upcoming) */}
                <div className="w-80 bg-gray-50 rounded-3xl p-6 border border-gray-200 hidden xl:block">
                    <h3 className="font-bold text-gray-900 mb-4">Upcoming Schedule</h3>
                    <div className="space-y-3">
                        {combinedUpcoming.map(item => (
                            <div key={item.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                                <div className="flex items-start gap-3">
                                    <div className={`p-2 rounded-lg text-center min-w-[50px] ${item.type === 'goal' ? 'bg-purple-100' : 'bg-orange-100'}`}>
                                        <span className={`block text-xs uppercase font-bold ${item.type === 'goal' ? 'text-purple-600' : 'text-orange-600'}`}>{format(item.date, 'MMM')}</span>
                                        <span className="block text-lg font-bold text-gray-900">{format(item.date, 'd')}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 overflow-hidden">
                                            {item.type === 'goal' && <Target className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                                            <p className="font-semibold text-gray-900 text-sm truncate">{item.title}</p>
                                        </div>
                                        {item.type === 'event' ? (
                                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                                <Clock className="w-3 h-3" /> {format(item.date, 'h:mm a')}
                                            </p>
                                        ) : (
                                            <p className="text-xs text-purple-500 font-medium mt-1">Goal Deadline</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {combinedUpcoming.length === 0 && (
                            <div className="text-center py-8">
                                <CalendarIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-sm text-gray-400">No upcoming items.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6"
                        >
                            <h2 className="text-xl font-bold mb-6">Add Event</h2>
                            <form onSubmit={handleCreateEvent} className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    value={newEvent.title}
                                    onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                                    placeholder="Event Title"
                                />
                                <input
                                    type="text"
                                    value={newEvent.description}
                                    onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                                    placeholder="Description (Optional)"
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Start Date & Time</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={newEvent.startDate}
                                            onChange={e => setNewEvent({ ...newEvent, startDate: e.target.value })}
                                            className="w-full px-4 py-2 border rounded-xl outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">End Date & Time</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={newEvent.endDate}
                                            onChange={e => setNewEvent({ ...newEvent, endDate: e.target.value })}
                                            className="w-full px-4 py-2 border rounded-xl outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                    <button type="submit" className="px-6 py-2 bg-orange-600 text-white rounded-xl">Add Event</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
