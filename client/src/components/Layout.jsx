import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Wrench,
  Vote,
  ReceiptIndianRupee,
  Bell,
  ShieldCheck,
  LogOut,
  LogIn,
  Menu,
  X,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SmartImage from './SmartImage';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Building2, public: true },
    { to: '/resident', label: 'Dashboard', icon: LayoutDashboard, auth: true },
    { to: '/complaints', label: 'Complaints', icon: Wrench, auth: true },
    { to: '/voting', label: 'Voting', icon: Vote, auth: true },
    { to: '/billing', label: 'Billing', icon: ReceiptIndianRupee, auth: true },
    { to: '/notices', label: 'Notices', icon: Bell, auth: true }
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheck, admin: true });
  }

  const visibleNav = navItems.filter((item) => item.public || Boolean(user));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md shadow-emerald-950/50 ring-1 ring-emerald-400/40">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="block text-base sm:text-lg font-bold tracking-tight text-white leading-none">
                  Smart Society Residency
                </span>
                <span className="hidden sm:block text-[11px] text-emerald-400 font-medium mt-0.5">
                  Smart Society Governance Platform
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* User Action Pill */}
            <div className="hidden lg:flex items-center gap-3">
              {user ? (
                <>
                  <div className="flex items-center gap-2.5 bg-slate-800/90 border border-slate-700 rounded-full pl-1.5 pr-3 py-1">
                    <SmartImage
                      src={user.avatar}
                      alt={user.name}
                      fallbackType="avatar"
                      fallbackLabel={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <div className="text-left leading-tight">
                      <p className="text-xs font-semibold text-white">{user.name}</p>
                      <p className="text-[11px] text-emerald-400 font-medium">
                        {user.role === 'admin' ? 'Admin' : `Flat ${user.flatNumber}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm transition"
                  >
                    <LogIn className="h-4 w-4" />
                    Resident / Admin Portal
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-3 space-y-1.5">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-slate-800">
              {user ? (
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="text-sm font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-emerald-400">
                      {user.role === 'admin' ? 'Society Admin' : `Flat ${user.flatNumber}`}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-slate-800 border border-slate-700"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-600"
                >
                  <LogIn className="h-4 w-4" />
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="no-print bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Smart Society Residency</h3>
                  <p className="text-xs text-emerald-400">
                    Smart Society Governance, Simplified for Every Resident.
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                Transparent, Accountable, and Connected Community Living. Official digital
                governance hub for Smart Society Residency flat owners, tenants, and committee
                administrators.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  Sector 21, Knowledge Park Boulevard, Pune
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  Estate Desk: +91 20 4821 9000
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-emerald-400" />
                  helpdesk@smartsociety.com
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                Governance Modules
              </h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link to="/resident" className="hover:text-emerald-400 transition">
                    Resident Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/complaints" className="hover:text-emerald-400 transition">
                    Complaint Management
                  </Link>
                </li>
                <li>
                  <Link to="/voting" className="hover:text-emerald-400 transition">
                    Online Community Voting
                  </Link>
                </li>
                <li>
                  <Link to="/billing" className="hover:text-emerald-400 transition">
                    Maintenance Billing
                  </Link>
                </li>
                <li>
                  <Link to="/notices" className="hover:text-emerald-400 transition">
                    Official Notice Board
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                Quick Access
              </h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link to="/login" className="hover:text-emerald-400 transition">
                    Resident & Admin Login
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-emerald-400 transition">
                    Managing Committee Panel
                  </Link>
                </li>
                <li className="pt-2 text-xs text-slate-500">
                  Reg. No: MH/HSG/SSR/2019/4821
                </li>
                <li className="text-xs text-slate-500">
                  Unified Mentor Internship Project
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Smart Society Residency. All rights reserved.</p>
            <p>Transparent, Accountable, and Connected Community Living.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
