import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bus, Eye, EyeOff, LogIn, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const DEMO_ACCOUNTS = [
  { role: 'Super Admin', email: 'superadmin@vishnutransport.com', password: 'Admin@1234',   color: 'bg-red-100 text-red-700' },
  { role: 'Coordinator', email: 'coordinator@vishnutransport.com', password: 'Coord@1234',  color: 'bg-violet-100 text-violet-700' },
  { role: 'Accounts',    email: 'accounts@vishnutransport.com',   password: 'Accts@1234',   color: 'bg-emerald-100 text-emerald-700' },
  { role: 'Incharge',    email: 'incharge@vishnutransport.com',   password: 'Inch@1234',    color: 'bg-orange-100 text-orange-700' },
  { role: 'Student',     email: 'student@vishnutransport.com',    password: 'Student@1234', color: 'bg-blue-100 text-blue-700' },
];

const ROLE_ROUTES = {
  student: '/dashboard', coordinator: '/dashboard',
  accounts: '/dashboard', incharge: '/dashboard', superadmin: '/dashboard',
};

const Login = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle();
      navigate(ROLE_ROUTES[user.role] || '/dashboard');
    } catch (err) {
      const code = err.code || '';
      const msg = code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')
        ? 'Sign-in cancelled'
        : code.includes('popup-blocked')
        ? 'Pop-up was blocked by your browser. Please allow pop-ups for this site.'
        : err.message || 'Google sign-in failed';
      toast.error(msg);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(ROLE_ROUTES[user.role] || '/dashboard');
    } catch (err) {
      // Map Firebase Auth error codes to friendly messages
      const code = err.code || '';
      const msg =
        code.includes('wrong-password') || code.includes('invalid-credential')
          ? 'Incorrect email or password'
          : code.includes('user-not-found')
          ? 'No account found with this email'
          : code.includes('too-many-requests')
          ? 'Too many attempts. Please try again later.'
          : err.message || 'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">

        {/* Left: Branding */}
        <div className="hidden md:block text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
              <Bus className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="font-bold text-xl">Vishnu Transport</p>
              <p className="text-sm text-white/60">College Bus Management</p>
            </div>
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Manage your college<br />
            <span className="text-primary-300">bus pass</span> easily.
          </h1>
          <p className="text-white/60 text-sm leading-relaxed mb-8">
            Apply for a bus pass, track your application status, and get your seat allotted — all in one place.
          </p>
          {['Multi-step bus pass application', 'Real-time seat availability', 'Secure Firebase authentication'].map((f) => (
            <div key={f} className="flex items-center gap-3 mb-3">
              <div className="w-5 h-5 rounded-full bg-primary-400 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">✓</span>
              </div>
              <span className="text-sm text-white/70">{f}</span>
            </div>
          ))}
        </div>

        {/* Right: Login card */}
        <div>
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            {/* Mobile logo */}
            <div className="md:hidden flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                <Bus className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Vishnu Transport</p>
                <p className="text-xs text-slate-500">College Bus Management</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">Sign In</h2>
            <p className="text-sm text-slate-500 mb-6">Enter your credentials to continue</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="form-input pl-10"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="form-input pl-10 pr-10"
                    placeholder="Your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? <LoadingSpinner size="sm" /> : <LogIn className="w-4 h-4" />}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400">or</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700 disabled:opacity-50"
              >
                {googleLoading ? <LoadingSpinner size="sm" /> : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                {googleLoading ? 'Signing in…' : 'Continue with Google'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-4">
              New student?{' '}
              <Link to="/register" className="text-primary-600 font-semibold hover:underline">Create Account</Link>
            </p>

            {/* Demo accounts */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400 font-semibold mb-3 text-center uppercase tracking-wide">
                Demo accounts — click to fill
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {DEMO_ACCOUNTS.map(({ role, email, password, color }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setForm({ email, password })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${color} transition-transform hover:scale-105`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400 text-center mt-2">
                Run <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono">npm run seed</code> in the backend first
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
