import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, GraduationCap, ShieldAlert } from 'lucide-react';
import { adminService } from '../../services/adminService';

const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
    >
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">{label}</p>
                <h3 className="text-3xl font-bold text-gray-900 mt-1">{value}</h3>
            </div>
            <div className={`p-3 rounded-lg ${color} text-white`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    </motion.div>
);

export const AdminDashboardHome = () => {
    const [stats, setStats] = useState({
        total: 0,
        students: 0,
        teachers: 0,
        admins: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const users = await adminService.getUsers();
                setStats({
                    total: users.length,
                    students: users.filter((u: any) => u.role === 'STUDENT').length,
                    teachers: users.filter((u: any) => u.role === 'TEACHER').length,
                    admins: users.filter((u: any) => u.role === 'ADMIN').length,
                });
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">System Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    icon={Users}
                    label="Total Users"
                    value={stats.total}
                    color="bg-gray-800"
                />
                <StatCard
                    icon={GraduationCap}
                    label="Students"
                    value={stats.students}
                    color="bg-indigo-600"
                />
                <StatCard
                    icon={Users}
                    label="Teachers"
                    value={stats.teachers}
                    color="bg-emerald-600"
                />
                <StatCard
                    icon={ShieldAlert}
                    label="Admins"
                    value={stats.admins}
                    color="bg-red-600"
                />
            </div>
        </div>
    );
};
