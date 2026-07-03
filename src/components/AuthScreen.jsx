/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Building2, Mail, Lock, User, Phone, Home, Info } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthScreen({ addToast }) {
  const { login } = useAuth();
  
  // Tabs: 'login' | 'register'
  const [tab, setTab] = useState('login');
  
  // Role toggles
  const [role, setRole] = useState('resident');
  
  // Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please enter your email and password.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (res.ok) {
        addToast(`Welcome back, ${data.user.name}!`, 'success');
        login(data.token, data.user);
      } else {
        addToast(data.error || 'Login failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error during login.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!name || !email || !password) {
      addToast('Name, email, and password are required.', 'error');
      return;
    }
    if (role === 'resident' && !flatNumber) {
      addToast('Flat number is required for residents.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          flatNumber: role === 'resident' ? flatNumber : undefined,
          phoneNumber: phoneNumber || undefined
        })
      });

      const data = await res.json();
      if (res.ok) {
        addToast('Registration successful! Logging you in...', 'success');
        login(data.token, data.user);
      } else {
        addToast(data.error || 'Registration failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error during registration.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setTab('login');
    addToast('Demo credentials prefilled! Click Login to proceed.', 'info');
  };

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 transition-colors font-sans"
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-slate-950/70 dark:bg-slate-950/70" />
      <div className="relative max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white/90 dark:bg-slate-900/30 rounded-3xl overflow-hidden border border-slate-100/80 dark:border-slate-800 shadow-2xl backdrop-blur-xl">
        
        {/* Left Side: Editorial Banner Panel */}
        <div className="lg:col-span-5 bg-indigo-600 dark:bg-indigo-700 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle graphic effects */}
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-indigo-500/30 blur-2xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-indigo-500/30 blur-2xl pointer-events-none" />

          <div className="space-y-4 relative z-10">
            <div className="p-3 bg-white/10 w-fit rounded-2xl border border-white/10 backdrop-blur-md">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-sans tracking-tight leading-tight">
                Society Maintenance Tracker
              </h1>
              <p className="text-indigo-200 text-xs uppercase font-bold tracking-widest mt-1">
                Housing Co-Operative Platform
              </p>
            </div>
          </div>

          <div className="space-y-6 mt-12 lg:mt-0 relative z-10">
            <p className="text-sm font-light leading-relaxed text-indigo-100">
              Welcome to your digital society hub. Raise support requests, attach photographs, track priority levels in real-time, and stay updated with administrative pinning notifications instantly.
            </p>

            <div className="border-t border-white/10 pt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="w-7 h-7 rounded-full bg-indigo-400 border border-indigo-600 flex items-center justify-center text-[10px] font-bold">JD</div>
                <div className="w-7 h-7 rounded-full bg-indigo-300 border border-indigo-600 flex items-center justify-center text-[10px] font-bold">AM</div>
              </div>
              <p className="text-[11px] text-indigo-200">
                Trusted by 500+ apartment blocks.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Tab Forms */}
        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            {/* Nav tabs */}
            <div className="flex border-b border-slate-100 dark:border-slate-800 pb-2">
              <button
                onClick={() => { setTab('login'); }}
                className={`pb-2.5 text-sm font-bold tracking-tight border-b-2 transition-all cursor-pointer px-4 ${
                  tab === 'login'
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-500 dark:text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
                style={{ minHeight: '38px' }}
              >
                Sign In
              </button>
              <button
                onClick={() => { setTab('register'); }}
                className={`pb-2.5 text-sm font-bold tracking-tight border-b-2 transition-all cursor-pointer px-4 ${
                  tab === 'register'
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-500 dark:text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
                style={{ minHeight: '38px' }}
              >
                Create Resident Account
              </button>
            </div>

            {/* LOGIN FORM */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4 animate-fadeIn">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Access Portal
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Sign in to check complaints, announcements, or update records.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        id="login-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@society.com"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3.5" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Security Password
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        id="login-pass"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3.5" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-100 dark:shadow-none cursor-pointer flex items-center justify-center gap-1.5"
                  style={{ minHeight: '46px' }}
                >
                  {submitting ? 'Verifying Coordinates...' : 'Sign In to Portal'}
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4 animate-fadeIn">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Resident Registration
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Register your flat details to gain active access.
                  </p>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Email address
                    </label>
                    <div className="relative">
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@society.com"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Create Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-pass"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-flat" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Flat / Door Number
                    </label>
                    <div className="relative">
                      <input
                        id="reg-flat"
                        type="text"
                        required
                        value={flatNumber}
                        onChange={(e) => setFlatNumber(e.target.value)}
                        placeholder="e.g. B-402"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Home className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <input
                        id="reg-phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g. +1 555-0100"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
                      />
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  style={{ minHeight: '44px' }}
                >
                  {submitting ? 'Registering...' : 'Register as Resident'}
                </button>
              </form>
            )}
          </div>

          {/* Quick Demo Credentials Widget */}
          <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2.5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              Quick Sandbox Testing Coordinates
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-medium">
              <div
                onClick={() => fillDemoAccount('resident@society.com', 'resident123')}
                className="p-2 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-lg cursor-pointer transition-colors bg-white dark:bg-slate-900 group"
              >
                <p className="text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Resident Demo Account</p>
                <p className="font-semibold text-slate-700 dark:text-slate-200">resident@society.com</p>
                <p className="text-slate-400 text-[10px] mt-0.5">Password: <span className="font-bold text-slate-600 dark:text-slate-300">resident123</span></p>
              </div>

              <div
                onClick={() => fillDemoAccount('admin@society.com', 'admin123')}
                className="p-2 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-lg cursor-pointer transition-colors bg-white dark:bg-slate-900 group"
              >
                <p className="text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Admin Demo Account</p>
                <p className="font-semibold text-slate-700 dark:text-slate-200">admin@society.com</p>
                <p className="text-slate-400 text-[10px] mt-0.5">Password: <span className="font-bold text-slate-600 dark:text-slate-300">admin123</span></p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
