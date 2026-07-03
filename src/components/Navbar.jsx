/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Moon, Sun, LogOut, User as UserIcon, ShieldAlert, Building2 } from 'lucide-react';

export default function Navbar({ onEditProfile }) {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('society_dark_mode');
    return saved === 'true';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('society_dark_mode', String(darkMode));
  }, [darkMode]);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 dark:bg-indigo-500 rounded-lg text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-sans font-bold tracking-tight text-slate-900 dark:text-white text-base sm:text-lg leading-tight">
              Society Maintenance
            </h1>
            <p className="font-mono text-[10px] text-slate-400 dark:text-slate-500 leading-none">
              CO-OPERATIVE HOUSING
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Identity Tag */}
          <div className="hidden sm:flex flex-col items-end text-right">
            <span className="font-sans font-medium text-xs text-slate-800 dark:text-slate-200">
              {user.name}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              {user.role === 'admin' ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40">
                  <ShieldAlert className="w-2.5 h-2.5" />
                  Administrator
                </span>
              ) : (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                  Flat {user.flatNumber}
                </span>
              )}
            </div>
          </div>

          {/* Edit Profile Button */}
          <button
            onClick={onEditProfile}
            title="Edit Profile"
            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-slate-100 dark:border-slate-800"
            style={{ width: '40px', height: '40px' }}
          >
            <UserIcon className="w-4.5 h-4.5" />
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-slate-100 dark:border-slate-800"
            style={{ width: '40px', height: '40px' }}
          >
            {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Logout Button */}
          <button
            onClick={logout}
            title="Sign Out"
            className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer flex items-center justify-center border border-rose-100 dark:border-rose-900/30"
            style={{ width: '40px', height: '40px' }}
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
