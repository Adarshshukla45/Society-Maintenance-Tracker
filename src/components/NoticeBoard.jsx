/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Megaphone, Pin, Plus, Trash2, Calendar, User, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function NoticeBoard({ token, addToast }) {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Notice Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, [token]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notices', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      } else {
        addToast('Failed to load notice board.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error loading notices.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      addToast('Please fill in notice title and description.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content, isImportant })
      });

      if (res.ok) {
        addToast('Notice published successfully!', 'success');
        setTitle('');
        setContent('');
        setIsImportant(false);
        setShowAddForm(false);
        fetchNotices();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to publish notice.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error publishing notice.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotice = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;

    try {
      const res = await fetch(`/api/notices/${noticeId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        addToast('Notice deleted successfully.', 'success');
        setNotices(prev => prev.filter(n => n.id !== noticeId));
      } else {
        addToast('Failed to delete notice.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error deleting notice.', 'error');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
      {/* Notice Board Header */}
      <div className="p-5 sm:p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-sans font-bold text-slate-900 dark:text-white text-base">
              Society Notice Board
            </h2>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400">
              Latest rules, activities and updates
            </p>
          </div>
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all cursor-pointer"
            style={{ minHeight: '36px' }}
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAddForm ? 'Close' : 'Publish Notice'}
          </button>
        )}
      </div>

      {/* Add Notice Form (Admin only) */}
      <AnimatePresence>
        {showAddForm && user?.role === 'admin' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-slate-100 dark:border-slate-800"
          >
            <form onSubmit={handleCreateNotice} className="p-5 sm:p-6 bg-indigo-50/30 dark:bg-indigo-950/10 space-y-4">
              <h3 className="font-sans font-semibold text-sm text-slate-900 dark:text-white">
                Post an Announcement
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Notice Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Scheduled Maintenance, Festive Celebrations, Parking Instructions"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Announcement Body
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={4}
                    placeholder="Provide full description of the notice or announcement here..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>

                <div className="flex items-center">
                  <label className="relative flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isImportant}
                      onChange={(e) => setIsImportant(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                      <Pin className="w-3.5 h-3.5 text-amber-500" />
                      Mark as Urgent / Pin to top & Email Residents
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  style={{ minHeight: '38px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-semibold rounded-lg text-xs shadow-sm transition-all cursor-pointer"
                  style={{ minHeight: '38px' }}
                >
                  {submitting ? 'Publishing...' : 'Publish Board Announcement'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notices List */}
      <div className="p-5 sm:p-6 divide-y divide-slate-100 dark:divide-slate-800">
        {loading ? (
          <div className="py-8 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
            <div className="w-6 h-6 border-2 border-indigo-600 dark:border-indigo-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-xs font-sans">Syncing notice board...</p>
          </div>
        ) : notices.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500">
            <Info className="w-10 h-10 stroke-[1.5] mb-2 text-slate-300 dark:text-slate-700" />
            <p className="text-sm font-semibold">No active notices</p>
            <p className="text-xs max-w-xs mt-1">There are no administrative circulars or warnings published currently.</p>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {notices.map((notice) => (
              <motion.div
                key={notice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl transition-all border ${
                  notice.isImportant
                    ? 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-200/60 dark:border-amber-900/40 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/60'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    {/* Header line with Pin or Megaphone */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {notice.isImportant && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
                          <Pin className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          Urgent Pinned Notice
                        </span>
                      )}
                      <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white leading-tight">
                        {notice.title}
                      </h4>
                    </div>

                    {/* Content */}
                    <p className="font-sans text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap pt-1.5">
                      {notice.content}
                    </p>

                    {/* Metadata footer */}
                    <div className="flex items-center gap-4 pt-3 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(notice.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        By: {notice.createdByName}
                      </span>
                    </div>
                  </div>

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => handleDeleteNotice(notice.id)}
                      title="Delete notice"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      style={{ minWidth: '32px', minHeight: '32px' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
