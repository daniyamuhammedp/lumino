import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Target, Clock, Calendar, LogOut, Activity, UserCheck } from 'lucide-react';
import { authService } from '../../services/authService';
import { cn } from '../../lib/utils';

export const Sidebar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    // Assuming this Sidebar component is for students based on the original paths.
    // The instruction implies a need for both student and teacher sidebars,
    // but this component currently only renders one set of nav items.
    // For the purpose of this edit, we will ensure the student sidebar has 'Daily Activity'.
    // The 'Manage Tasks' for teacher sidebar would require a separate component or conditional rendering.
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
        { icon: CheckSquare, label: 'Tasks', path: '/student/tasks' },
        { icon: Target, label: 'Goals', path: '/student/goals' },
        { icon: Clock, label: 'Focus Timer', path: '/student/timer' },
        { icon: Calendar, label: 'Calendar', path: '/student/calendar' },
        { icon: Activity, label: 'Daily Activity', path: '/student/activity' },
        { icon: UserCheck, label: 'Attendance', path: '/student/attendance' },
    ];

    return (
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen fixed left-0 top-0 z-20">
            <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    L
                </div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                    LUMINO
                </h1>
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
                                    ? "bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-100"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
};
