import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './components/AdminSidebar';
import { motion } from 'framer-motion';

export const AdminDashboardLayout = () => {
    return (
        <div className="flex min-h-screen bg-gray-100">
            <AdminSidebar />
            <main className="flex-1 md:ml-64 p-8 overflow-y-auto h-screen">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Outlet />
                </motion.div>
            </main>
        </div>
    );
};
