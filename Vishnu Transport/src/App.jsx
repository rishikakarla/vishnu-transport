import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/common/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';
import ApplicationForm from './pages/ApplicationForm';
import ApplicationSuccess from './pages/ApplicationSuccess';
import ApplicationDetail from './pages/ApplicationDetail';

// Coordinator Pages
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import ManageColleges from './pages/coordinator/ManageColleges';
import ManageRoutes from './pages/coordinator/ManageRoutes';

// Accounts Pages
import AccountsDashboard from './pages/accounts/AccountsDashboard';

// Incharge Pages
import InchargeDashboard from './pages/incharge/InchargeDashboard';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import ManageUsers from './pages/superadmin/ManageUsers';

// ─── Route Guards ─────────────────────────────────────────────────────────────
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
};

// ─── Dashboard Router (role-based) ────────────────────────────────────────────
const DashboardRouter = () => {
  const { user } = useAuth();
  switch (user?.role) {
    case 'student':     return <StudentDashboard />;
    case 'coordinator': return <CoordinatorDashboard />;
    case 'accounts':    return <AccountsDashboard />;
    case 'incharge':    return <InchargeDashboard />;
    case 'superadmin':  return <SuperAdminDashboard />;
    default:            return <Navigate to="/login" replace />;
  }
};

const App = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Shared private routes */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardRouter /></PrivateRoute>} />
      <Route path="/applications/:id" element={<PrivateRoute><ApplicationDetail /></PrivateRoute>} />

      {/* Student routes */}
      <Route path="/apply" element={<PrivateRoute roles={['student']}><ApplicationForm /></PrivateRoute>} />
      <Route path="/application-success" element={<PrivateRoute roles={['student']}><ApplicationSuccess /></PrivateRoute>} />
      <Route path="/my-application" element={<PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>} />

      {/* Coordinator routes */}
      <Route path="/applications" element={
        <PrivateRoute roles={['coordinator', 'accounts', 'incharge', 'superadmin']}>
          <CoordinatorDashboard />
        </PrivateRoute>
      } />
      <Route path="/colleges" element={
        <PrivateRoute roles={['coordinator', 'superadmin']}>
          <ManageColleges />
        </PrivateRoute>
      } />
      <Route path="/routes" element={
        <PrivateRoute roles={['coordinator', 'superadmin']}>
          <ManageRoutes />
        </PrivateRoute>
      } />
      <Route path="/boarding-points" element={
        <PrivateRoute roles={['coordinator', 'superadmin']}>
          {/* Uses ManageRoutes with boarding points tab for simplicity */}
          <ManageRoutes />
        </PrivateRoute>
      } />

      {/* Accounts routes */}
      <Route path="/payments" element={
        <PrivateRoute roles={['accounts', 'superadmin']}>
          <AccountsDashboard />
        </PrivateRoute>
      } />
      <Route path="/revenue" element={
        <PrivateRoute roles={['accounts', 'superadmin']}>
          <AccountsDashboard />
        </PrivateRoute>
      } />

      {/* Incharge routes */}
      <Route path="/students" element={
        <PrivateRoute roles={['incharge', 'superadmin']}>
          <InchargeDashboard />
        </PrivateRoute>
      } />

      {/* Super Admin routes */}
      <Route path="/users" element={
        <PrivateRoute roles={['superadmin']}>
          <ManageUsers />
        </PrivateRoute>
      } />
      <Route path="/analytics" element={
        <PrivateRoute roles={['superadmin']}>
          <SuperAdminDashboard />
        </PrivateRoute>
      } />

      {/* Profile (shared) */}
      <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// Simple Profile Page
const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = React.useRef(null);
  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Your account information</p>
      </div>
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-500">Email</span>
            <span className="text-sm font-semibold text-slate-800">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-500">Phone</span>
            <span className="text-sm font-semibold text-slate-800">{user?.phone || '—'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm text-slate-500">Role</span>
            <span className="text-sm font-semibold text-slate-800 capitalize">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
