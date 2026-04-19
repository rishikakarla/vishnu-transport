import React from 'react';
import { Bell, Menu, Bus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ROLE_LABELS = {
  student: 'Student Portal',
  coordinator: 'Coordinator Portal',
  accounts: 'Accounts Portal',
  incharge: 'Bus Incharge Portal',
  superadmin: 'Super Admin Portal',
};

const Navbar = ({ onMobileMenuToggle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center px-4 gap-4 sticky top-0 z-30">
      {/* Mobile menu toggle */}
      <button
        className="md:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors"
        onClick={onMobileMenuToggle}
      >
        <Menu className="w-5 h-5 text-slate-600" />
      </button>

      {/* Logo (mobile only) */}
      <div className="md:hidden flex items-center gap-2">
        <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
          <Bus className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-slate-900 text-sm">Vishnu Transport</span>
      </div>

      {/* Portal label */}
      <div className="hidden md:block">
        <p className="text-sm font-semibold text-slate-800">{ROLE_LABELS[user?.role]}</p>
      </div>

      <div className="flex-1" />

      {/* Notifications (placeholder) */}
      <button className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors">
        <Bell className="w-5 h-5 text-slate-600" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
      </button>

      {/* User avatar */}
      <button
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
      >
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
          <span className="text-white font-semibold text-sm">{user?.name?.charAt(0)?.toUpperCase()}</span>
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name}</p>
          <p className="text-xs text-slate-500 capitalize leading-tight">{user?.role}</p>
        </div>
      </button>
    </header>
  );
};

export default Navbar;
