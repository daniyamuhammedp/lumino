import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, CheckSquare, Calendar as CalendarIcon } from 'lucide-react';
import { authService } from '../../../services/authService';
import { cn } from '../../../lib/utils';

export const TeacherSidebar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/teacher/dashboard' },
        { icon: Users, label: 'My Students', path: '/teacher/students' },
        { icon: CheckSquare, label: 'Manage Tasks', path: '/teacher/tasks' },
        { icon: CalendarIcon, label: 'Attendance History', path: '/teacher/attendance-history' },
    ];

    return (
        <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800 h-screen fixed left-0 top-0 z-20">
            <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    L
                </div>
                <h1 className="text-2xl font-bold">Lumino <span className="text-xs font-normal text-slate-400 block">Teacher</span></h1>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-400 hover:bg-red-950/30 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
};
