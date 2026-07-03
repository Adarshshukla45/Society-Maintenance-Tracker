/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import Navbar from './components/Navbar.jsx';
import ResidentDashboard from './components/ResidentDashboard.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import ProfileEditor from './components/ProfileEditor.jsx';
import ToastContainer from './components/Toast.jsx';
import { motion, AnimatePresence } from 'motion/react';
import { Building2 } from 'lucide-react';

function DashboardSwitch() {
  const { user, token, loading } = useAuth();
  
  // Profile Editor Modal State
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Toast State
  const [toasts, setToasts] = useState([]);

  const addToast = (text, type) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Full-screen initialization loader
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center font-sans">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-3.5 text-center"
        >
          <div className="p-3 bg-indigo-600 dark:bg-indigo-500 rounded-2xl text-white shadow-xl shadow-indigo-100 dark:shadow-none animate-pulse">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white tracking-tight">
              SOCIETY PORTAL
            </h2>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-widest mt-0.5 animate-pulse">
              SYNCING SECURITY WORKSPACES...
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Gatekeep: Unauthenticated view
  if (!user || !token) {
    return (
      <>
        <AuthScreen addToast={addToast} />
        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col transition-colors font-sans">
      {/* Dynamic Header navbar */}
      <Navbar onEditProfile={() => setShowProfileModal(true)} />

      {/* Main content viewport */}
      <main className="flex-1">
        {user.role === 'admin' ? (
          <AdminDashboard token={token} addToast={addToast} />
        ) : (
          <ResidentDashboard
            token={token}
            addToast={addToast}
            showProfileEditor={showProfileModal}
            onCloseProfileEditor={() => setShowProfileModal(false)}
          />
        )}
      </main>

      {/* Floating System Notification Center */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* MODAL OVERLAY: Edit Profile */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProfileModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base">
                    Edit Account Profile
                  </h3>
                  <p className="font-sans text-xs text-slate-400 dark:text-slate-500">
                    Update your local display identity and telephone contact coordinates.
                  </p>
                </div>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  style={{ minWidth: '32px', minHeight: '32px' }}
                >
                  ✕
                </button>
              </div>

              <ProfileEditor
                token={token}
                onSuccess={() => setShowProfileModal(false)}
                onCancel={() => setShowProfileModal(false)}
                addToast={addToast}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer credits */}
      <footer className="py-6 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 transition-colors text-center">
        <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
          SOCIETY MAINTENANCE TRACKER © 2026 • WORKFLOW-DRIVEN SLA & COMPLAINT LIFECYCLES
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DashboardSwitch />
    </AuthProvider>
  );
}
