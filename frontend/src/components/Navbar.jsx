import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Menu, X, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, studentId, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-gov-800 text-white'
        : 'text-slate-700 hover:bg-gov-50 hover:text-gov-800'
    }`;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Government-style utility bar */}
      <div className="bg-gov-900 text-blue-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>🇮🇳 Sarkari Job Scope — Citizen Eligibility & Exam Discovery Portal</span>
          <span className="hidden sm:inline text-blue-200">
            Verified Syllabus • Category Age Relaxation • Selection Roadmap
          </span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-lg bg-gov-800 text-white flex items-center justify-center shadow-sm group-hover:bg-gov-700 transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-gov-900 leading-none">
                Sarkari Job Scope
              </span>
              <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                Govt. Exam Eligibility Engine
              </span>
            </div>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/profile" className={navLinkClass}>
              Check Eligibility
            </NavLink>
            <NavLink
              to={studentId ? `/dashboard/${studentId}` : '/dashboard'}
              className={navLinkClass}
            >
              Dashboard
            </NavLink>
            <NavLink to="/jobs" className={navLinkClass}>
              Browse Jobs
            </NavLink>
            <NavLink to="/admin" className={navLinkClass}>
              Admin Panel
            </NavLink>
          </nav>

          {/* Auth actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full">
                  <UserCircle className="w-4 h-4 text-gov-700" />
                  {user.name}
                  {user.role === 'admin' && (
                    <span className="ml-1 text-[10px] uppercase tracking-wide bg-gov-800 text-white px-1.5 py-0.5 rounded">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-red-600 px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-red-200 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gov-800 border border-gov-700 px-4 py-1.5 rounded-md hover:bg-gov-50 transition-colors"
              >
                <UserCircle className="w-4 h-4" />
                Login / Sign Up
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <NavLink to="/" end className={`block ${navLinkClass({ isActive: false })}`} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/profile" className={`block ${navLinkClass({ isActive: false })}`} onClick={() => setMenuOpen(false)}>
            Check Eligibility
          </NavLink>
          <NavLink
            to={studentId ? `/dashboard/${studentId}` : '/dashboard'}
            className={`block ${navLinkClass({ isActive: false })}`}
            onClick={() => setMenuOpen(false)}
          >
            Dashboard
          </NavLink>
          <NavLink to="/jobs" className={`block ${navLinkClass({ isActive: false })}`} onClick={() => setMenuOpen(false)}>
            Browse Jobs
          </NavLink>
          <NavLink to="/admin" className={`block ${navLinkClass({ isActive: false })}`} onClick={() => setMenuOpen(false)}>
            Admin Panel
          </NavLink>
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md"
              >
                Logout ({user.name})
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 text-sm font-semibold text-gov-800 hover:bg-gov-50 rounded-md"
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
