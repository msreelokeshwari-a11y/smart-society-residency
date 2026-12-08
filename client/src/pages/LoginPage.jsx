import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const preferredTab = location.state?.preferredTab || (location.state?.requireAdmin ? 'admin' : 'resident');

  const [activeTab, setActiveTab] = useState(preferredTab); // 'resident' | 'admin' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    flatNumber: '',
    block: 'A',
    phone: '',
    ownershipType: 'Owner'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password, activeTab);
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/resident');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (role) => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      if (role === 'resident') {
        await login('flat102@smartsociety.com', 'resident123', 'resident');
        navigate('/resident');
      } else {
        await login('admin@smartsociety.com', 'admin123', 'admin');
        navigate('/admin');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await register(regForm);
      setSuccessMsg(res.message);
      setRegForm({
        name: '',
        email: '',
        password: '',
        flatNumber: '',
        block: 'A',
        phone: '',
        ownershipType: 'Owner'
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual & Quick Demo Column */}
        <div className="lg:col-span-5 relative bg-slate-900 text-white p-8 flex flex-col justify-between">
          <div className="absolute inset-0">
            <SmartImage
              src={SOCIETY_IMAGES.loginArchitecture}
              alt="Smart Society Residency Towers"
              fallbackType="hero"
              fallbackLabel="Smart Society Residency Portal"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/90 via-slate-900/85 to-slate-950/95" />
          </div>

          <div className="relative z-10 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Smart Society Residency</h2>
                <p className="text-xs text-emerald-400 font-medium">
                  Smart Society Governance, Simplified for Every Resident.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                Unified Resident & Committee Access
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Sign in to manage maintenance bills, submit service tickets, vote in active
                community polls, or administer society operations.
              </p>
            </div>
          </div>

          {/* One-Click Quick Demo Login Card */}
          <div className="relative z-10 mt-8 bg-slate-800/85 backdrop-blur border border-slate-700 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-4 w-4" />
              <span>One-Click Quick Demo Login</span>
            </div>
            <p className="text-xs text-slate-300">
              Instant evaluation access with pre-seeded Indian housing society data:
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemoLogin('resident')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-left transition shadow-md disabled:opacity-60"
            >
              <div>
                <p className="text-sm font-bold">Resident Demo (Flat B-102)</p>
                <p className="text-[11px] text-emerald-100">flat102@smartsociety.com / resident123</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemoLogin('admin')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-950 border border-slate-600 text-white text-left transition disabled:opacity-60"
            >
              <div>
                <p className="text-sm font-bold">Admin Demo (Society President)</p>
                <p className="text-[11px] text-slate-300">admin@smartsociety.com / admin123</p>
              </div>
              <ArrowRight className="h-4 w-4 text-amber-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Right Tabs & Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-xl mb-7">
            <button
              type="button"
              onClick={() => {
                setActiveTab('resident');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                activeTab === 'resident'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-4 w-4 text-emerald-600" />
              <span>Resident Login</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-amber-600" />
              <span>Admin Login</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                activeTab === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="h-4 w-4 text-slate-700" />
              <span>Register Resident</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab !== 'register' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {activeTab === 'admin'
                    ? 'Managing Committee Admin Login'
                    : 'Resident Portal Sign In'}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {activeTab === 'admin'
                    ? 'Authorized office bearers of Smart Society Residency.'
                    : 'Enter your registered resident email and password.'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeTab === 'admin' ? 'admin@smartsociety.com' : 'flat102@smartsociety.com'
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60"
              >
                {loading
                  ? 'Signing In...'
                  : activeTab === 'admin'
                  ? 'Sign In to Admin Dashboard'
                  : 'Sign In to Resident Portal'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Register New Resident</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Submit your flat details for Smart Society Residency verification. Admin approves
                  new residents directly in the Admin Panel.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="e.g., Sneha Kulkarni"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="+91 98220 00000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Block *
                  </label>
                  <select
                    value={regForm.block}
                    onChange={(e) => setRegForm({ ...regForm, block: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                    <option value="D">Block D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Flat Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.flatNumber}
                    onChange={(e) => setRegForm({ ...regForm, flatNumber: e.target.value })}
                    placeholder="e.g., D-201"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Residency Type
                  </label>
                  <select
                    value={regForm.ownershipType}
                    onChange={(e) => setRegForm({ ...regForm, ownershipType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Tenant">Tenant</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="resident@smartsociety.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Create Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60"
              >
                {loading ? 'Submitting Registration...' : 'Submit Resident Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
