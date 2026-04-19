import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Bus, MapPin, GraduationCap,
  Users, CreditCard, Settings, LogOut, ChevronLeft, ChevronRight,
  Building2, Route, BarChart3, UserCheck, Menu, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = {
  student: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/apply', icon: FileText, label: 'Apply for Bus Pass' },
    { to: '/my-application', icon: Bus, label: 'My Application' },
  ],
  coordinator: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/applications', icon: FileText, label: 'Applications' },
    { to: '/colleges', icon: Building2, label: 'Colleges' },
    { to: '/routes', icon: Route, label: 'Routes' },
    { to: '/boarding-points', icon: MapPin, label: 'Boarding Points' },
  ],
  accounts: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/applications', icon: FileText, label: 'Applications' },
    { to: '/payments', icon: CreditCard, label: 'Payments' },
    { to: '/revenue', icon: BarChart3, label: 'Revenue' },
  ],
  incharge: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: Users, label: 'My Students' },
  ],
  superadmin: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/applications', icon: FileText, label: 'Applications' },
    { to: '/users', icon: Users, label: 'Manage Users' },
    { to: '/colleges', icon: Building2, label: 'Colleges' },
    { to: '/routes', icon: Route, label: 'Routes' },
    { to: '/boarding-points', icon: MapPin, label: 'Boarding Points' },
    { to: '/payments', icon: CreditCard, label: 'Payments' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  ],
};

const ROLE_LABELS = {
  student: 'Student',
  coordinator: 'Bus Coordinator',
  accounts: 'Accounts',
  incharge: 'Bus Incharge',
  superadmin: 'Super Admin',
};

const ROLE_COLORS = {
  student: 'bg-blue-500',
  coordinator: 'bg-violet-500',
  accounts: 'bg-emerald-500',
  incharge: 'bg-orange-500',
  superadmin: 'bg-red-500',
};

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = NAV_ITEMS[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`flex items-center gap-3 p-4 border-b border-slate-200 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Bus className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-slate-900 text-sm leading-tight">Vishnu</p>
            <p className="text-xs text-slate-500 leading-tight">Transport</p>
          </div>
        )}
      </div>

      {/* User info */}
      {!collapsed && (
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${ROLE_COLORS[user?.role]} flex items-center justify-center flex-shrink-0`}>
              <span className="text-white font-bold text-sm">{user?.name?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 text-sm truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{ROLE_LABELS[user?.role]}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'} ${collapsed ? 'justify-center px-2' : ''}`
            }
            title={collapsed ? label : ''}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-slate-200 space-y-1">
        <NavLink
          to="/profile"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'} ${collapsed ? 'justify-center px-2' : ''}`
          }
          title={collapsed ? 'Profile' : ''}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Profile</span>}
        </NavLink>
        <button
          onClick={handleLogout}
          className={`sidebar-link sidebar-link-inactive w-full text-red-600 hover:bg-red-50 ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`hidden md:flex flex-col bg-white border-r border-slate-200 transition-all duration-300 relative ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3 text-slate-600" /> : <ChevronLeft className="w-3 h-3 text-slate-600" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
