
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { StudentDashboardLayout } from './pages/student/StudentDashboardLayout';
import { DashboardHome } from './pages/student/DashboardHome';
import { Tasks } from './pages/student/Tasks';
import { Goals } from './pages/student/Goals';
import { FocusTimer } from './pages/student/FocusTimer';
import { Calendar } from './pages/student/Calendar';
import { DailyActivity } from './pages/student/DailyActivity';
import { StudentAttendance } from './pages/student/Attendance';
import { TeacherDashboardLayout } from './pages/teacher/TeacherDashboardLayout';
import { TeacherDashboardHome } from './pages/teacher/TeacherDashboardHome';
import { StudentsList } from './pages/teacher/StudentsList';
import { TeacherTasks } from './pages/teacher/Tasks';
import { AttendanceHistory } from './pages/teacher/AttendanceHistory';
import { AdminDashboardLayout } from './pages/admin/AdminDashboardLayout';
import { AdminDashboardHome } from './pages/admin/AdminDashboardHome';
import { UserManagement } from './pages/admin/UserManagement';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route path="/student" element={<StudentDashboardLayout />}>
          <Route path="dashboard" element={<DashboardHome />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="goals" element={<Goals />} />
          <Route path="timer" element={<FocusTimer />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="activity" element={<DailyActivity />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<TeacherDashboardLayout />}>
          <Route path="dashboard" element={<TeacherDashboardHome />} />
          <Route path="students" element={<StudentsList />} />
          <Route path="tasks" element={<TeacherTasks />} />
          <Route path="attendance-history" element={<AttendanceHistory />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboardLayout />}>
          <Route path="dashboard" element={<AdminDashboardHome />} />
          <Route path="users" element={<UserManagement />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        <Route path="*" element={<div className="p-10 text-center text-red-500">404 - Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;
