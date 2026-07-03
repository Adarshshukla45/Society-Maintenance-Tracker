/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import NoticeBoard from './NoticeBoard.jsx';
import {
  ShieldAlert, Settings, AlertTriangle, ListFilter,
  Search, Home, Eye, CheckCircle, Save, Info,
  BarChart2, History, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminDashboard({ token, addToast }) {
  const { user } = useAuth();
  
  // Dashboard state
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  
  // Settings State
  const [overdueThreshold, setOverdueThreshold] = useState(5);
  const [savingSettings, setSavingSettings] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [overdueFilter, setOverdueFilter] = useState('All'); // 'All', 'Overdue Only'

  // Update Complaint State
  const [updateStatus, setUpdateStatus] = useState('Open');
  const [updatePriority, setUpdatePriority] = useState('Medium');
  const [updateNote, setUpdateNote] = useState('');
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch complaints, analytics, settings in parallel
      const [resComplaints, resAnalytics, resSettings] = await Promise.all([
        fetch('/api/complaints', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/analytics', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/settings', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (resComplaints.ok && resAnalytics.ok && resSettings.ok) {
        const dataComplaints = await resComplaints.json();
        const dataAnalytics = await resAnalytics.json();
        const dataSettings = await resSettings.json();

        setComplaints(dataComplaints.complaints || []);
        setAnalytics(dataAnalytics.analytics);
        setOverdueThreshold(dataSettings.overdueThresholdDays);
      } else {
        addToast('Failed to load administrative dashboard details.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error loading administrative dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ overdueThresholdDays: overdueThreshold })
      });

      if (res.ok) {
        addToast(`Overdue calculation threshold updated to ${overdueThreshold} days.`, 'success');
        // Refresh complaints to re-calculate overdue flags
        const resComplaints = await fetch('/api/complaints', { headers: { 'Authorization': `Bearer ${token}` } });
        const resAnalytics = await fetch('/api/admin/analytics', { headers: { 'Authorization': `Bearer ${token}` } });
        if (resComplaints.ok && resAnalytics.ok) {
          const dataComplaints = await resComplaints.json();
          const dataAnalytics = await resAnalytics.json();
          setComplaints(dataComplaints.complaints || []);
          setAnalytics(dataAnalytics.analytics);
        }
      } else {
        addToast('Failed to update threshold settings.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error updating settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleOpenUpdateModal = (complaint) => {
    setSelectedComplaint(complaint);
    setUpdateStatus(complaint.status);
    setUpdatePriority(complaint.priority);
    setUpdateNote('');
  };

  const handleUpdateComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    try {
      setSubmittingUpdate(true);
      const res = await fetch(`/api/complaints/${selectedComplaint.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: updateStatus,
          priority: updatePriority,
          note: updateNote.trim() || undefined
        })
      });

      if (res.ok) {
        addToast('Complaint status history appended successfully.', 'success');
        setSelectedComplaint(null);
        // Refresh full dashboard data
        const resComplaints = await fetch('/api/complaints', { headers: { 'Authorization': `Bearer ${token}` } });
        const resAnalytics = await fetch('/api/admin/analytics', { headers: { 'Authorization': `Bearer ${token}` } });
        if (resComplaints.ok && resAnalytics.ok) {
          const dataComplaints = await resComplaints.json();
          const dataAnalytics = await resAnalytics.json();
          setComplaints(dataComplaints.complaints || []);
          setAnalytics(dataAnalytics.analytics);
        }
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to update complaint details.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error while saving details.', 'error');
    } finally {
      setSubmittingUpdate(false);
    }
  };

  // Filter & Search & Sort: Overdue ones surface AT THE TOP first!
  const processedComplaints = complaints
    .filter(c => {
      // Search Box
      const query = searchQuery.toLowerCase();
      const matchSearch =
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.flatNumber.toLowerCase().includes(query) ||
        c.createdByName.toLowerCase().includes(query) ||
        c.id.toLowerCase().includes(query);

      // Category filter
      const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;

      // Status filter
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;

      // Overdue filter
      const matchOverdue = overdueFilter === 'All' || (overdueFilter === 'Overdue' && c.isOverdue);

      return matchSearch && matchCategory && matchStatus && matchOverdue;
    })
    .sort((a, b) => {
      // Overdue complaints first!
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;

      // High priority next
      const priorityWeights = { High: 3, Medium: 2, Low: 1 };
      const weightA = priorityWeights[a.priority] || 0;
      const weightB = priorityWeights[b.priority] || 0;
      if (weightA !== weightB) return weightB - weightA;

      // Newest first as third tier
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/30';
      case 'In Progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-900/30';
      case 'Resolved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/30';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900/30';
      case 'Medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/30';
      case 'Low': return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-6 sm:py-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-sans font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              Administrative Dashboard
            </h2>
            <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Societal maintenance controls, analytics, threshold configuration, and complaints lifecycles.
            </p>
          </div>
        </div>

        {/* Analytics Numeric Blocks */}
        {analytics && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Total Files</span>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{analytics.total}</h3>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">100%</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500">Unassigned / Open</span>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{analytics.open}</h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  {analytics.total ? Math.round((analytics.open / analytics.total) * 100) : 0}%
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-500">In Progress</span>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{analytics.inProgress}</h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  {analytics.total ? Math.round((analytics.inProgress / analytics.total) * 100) : 0}%
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-500">Resolved Files</span>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{analytics.resolved}</h3>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  {analytics.total ? Math.round((analytics.resolved / analytics.total) * 100) : 0}%
                </span>
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 bg-rose-50/50 dark:bg-rose-950/10 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/40 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                Overdue Concerns
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="text-xl sm:text-2xl font-bold font-mono text-rose-700 dark:text-rose-400">{analytics.overdue}</h3>
                <span className="text-[10px] text-rose-500 font-medium">Over {overdueThreshold} Days</span>
              </div>
            </div>
          </div>
        )}

        {/* Mid Row: Category Gauges & Config Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          
          {/* Category Distribution Gauges */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between shadow-xs">
            <div>
              <h3 className="font-sans font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-indigo-500" />
                Department / Category Distribution
              </h3>
              <p className="font-sans text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                Breakdown of raised tasks divided by society management divisions.
              </p>
            </div>

            {analytics?.byCategory && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                {Object.entries(analytics.byCategory).map(([cat, count]) => {
                  const maxCount = Math.max(...Object.values(analytics.byCategory), 1);
                  const percentage = Math.round((count / maxCount) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{cat}</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">{count} files</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Overdue Threshold settings */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between shadow-xs">
            <div>
              <h3 className="font-sans font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Settings className="w-4 h-4 text-indigo-500" />
                Configure SLA Thresholds
              </h3>
              <p className="font-sans text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                Define when an open complaint is flagged as Overdue (SLA violation).
              </p>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-4 mt-5">
              <div>
                <label htmlFor="settings-overdue" className="block text-xs font-semibold text-slate-700 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Age Limit (Days)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="settings-overdue"
                    type="number"
                    min="1"
                    max="90"
                    required
                    value={overdueThreshold}
                    onChange={(e) => setOverdueThreshold(parseInt(e.target.value, 10))}
                    className="w-24 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden text-center font-mono font-bold"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Days from Creation Date</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                style={{ minHeight: '40px' }}
              >
                <Save className="w-3.5 h-3.5" />
                {savingSettings ? 'Saving...' : 'Update SLA Config'}
              </button>
            </form>
          </div>
        </div>

        {/* Notice Board and Complaints Main */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          
          {/* Notice Board */}
          <div className="lg:col-span-1">
            <NoticeBoard token={token} addToast={addToast} />
          </div>

          {/* Complaints Table & Filters */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
              
              {/* Header Title */}
              <div>
                <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base">
                  Manage Maintenance Complaints
                </h3>
                <p className="font-sans text-xs text-slate-500 dark:text-slate-400">
                  Set status, priority, review photo attachments, and write historical timeline notes.
                </p>
              </div>

              {/* Filters Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                
                {/* Search Text */}
                <div className="sm:col-span-2 relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Flat, Resident name, Title..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden transition-colors"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                </div>

                {/* Status Filter */}
                <div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-855 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer focus:outline-hidden"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                {/* Overdue Only Filter */}
                <div>
                  <select
                    value={overdueFilter}
                    onChange={(e) => setOverdueFilter(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-855 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer focus:outline-hidden"
                  >
                    <option value="All">All Timelines</option>
                    <option value="Overdue">Overdue Only ⚠️</option>
                  </select>
                </div>
              </div>

              {/* Priority Overdue Highlight Info Banner */}
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-400">
                <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-500 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Notice:</strong> Complaints are sorted automatically. Any complaint calculated as <strong>Overdue (violating the {overdueThreshold}-day SLA)</strong> is automatically pinned to the very top of your queue so you can dispatch support teams.
                </p>
              </div>

              {/* Processed list */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60 pt-2 space-y-4">
                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <div className="w-6 h-6 border-2 border-indigo-600 dark:border-indigo-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-xs font-sans">Querying records...</p>
                  </div>
                ) : processedComplaints.length === 0 ? (
                  <div className="py-16 text-center flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <ListFilter className="w-12 h-12 stroke-[1.2] mb-3 text-slate-300 dark:text-slate-700" />
                    <p className="text-sm font-semibold">No complaints matched query</p>
                    <p className="text-xs max-w-xs mt-1">Adjust search terms or try another department filter.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {processedComplaints.map((comp) => (
                      <motion.div
                        key={comp.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`p-4 rounded-xl border transition-all ${
                          comp.isOverdue
                            ? 'bg-rose-50/40 dark:bg-rose-950/10 border-rose-200/50 dark:border-rose-900/40 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            
                            {/* Badges line */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {comp.isOverdue && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 animate-pulse">
                                  <AlertTriangle className="w-2.5 h-2.5 fill-rose-500 text-white" />
                                  Overdue SLA
                                </span>
                              )}
                              <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                                {comp.category}
                              </span>
                              <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getPriorityColor(comp.priority)}`}>
                                {comp.priority}
                              </span>
                              <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(comp.status)}`}>
                                {comp.status}
                              </span>
                            </div>

                            {/* Title */}
                            <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white leading-tight">
                              {comp.title}
                            </h4>

                            {/* Flat & Submitter info */}
                            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-600 dark:text-slate-400 font-medium">
                              <span className="flex items-center gap-1 text-slate-800 dark:text-slate-300">
                                <Home className="w-3.5 h-3.5" />
                                Flat {comp.flatNumber}
                              </span>
                              <span>•</span>
                              <span>Raised by: {comp.createdByName}</span>
                            </div>

                            {/* Date */}
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                              Date Raised: {new Date(comp.createdAt).toLocaleString()}
                            </p>
                          </div>

                          {/* Action view details */}
                          <button
                            onClick={() => handleOpenUpdateModal(comp)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors cursor-pointer self-stretch sm:self-center justify-center"
                            style={{ minHeight: '36px' }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Manage & Update
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MODAL: Update Complaint lifecycle, Priority, Notes */}
        <AnimatePresence>
          {selectedComplaint && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedComplaint(null)}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              />

              {/* Modal Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-4xl w-full p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                        {selectedComplaint.category}
                      </span>
                      {selectedComplaint.isOverdue && (
                        <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400">
                          Overdue SLA Flag
                        </span>
                      )}
                    </div>
                    <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base mt-1">
                      Manage Request: {selectedComplaint.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedComplaint(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    style={{ minWidth: '32px', minHeight: '32px' }}
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column (8 cols): Info, Attachment & Status history list */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Submitter Profile block */}
                    <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
                      <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                        Resident Contact Details
                      </h4>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-slate-400">Name</p>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedComplaint.createdByName}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Flat / Apartment</p>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">Flat {selectedComplaint.flatNumber}</p>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">
                        Reported Problem Description
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-100 dark:border-slate-800 whitespace-pre-wrap">
                        {selectedComplaint.description}
                      </p>
                    </div>

                    {/* Image Attachment preview */}
                    {selectedComplaint.photo && (
                      <div>
                        <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5">
                          Resident Photo Attachment
                        </h4>
                        <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden max-h-[220px] flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                          <img
                            src={selectedComplaint.photo}
                            alt="Complaint attachment"
                            className="max-w-full max-h-[220px] object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                    )}

                    {/* History */}
                    <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <History className="w-4 h-4 text-indigo-500" />
                        Status Progress Timeline
                      </h4>

                      <div className="relative border-l border-slate-100 dark:border-slate-800 pl-4 ml-1.5 space-y-4 py-1">
                        {selectedComplaint.statusHistory.map((hist, index) => (
                          <div key={hist.id || index} className="relative text-xs">
                            <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 ${
                              hist.status === 'Resolved' ? 'bg-emerald-500 border-emerald-100 dark:border-emerald-950' : 
                              hist.status === 'In Progress' ? 'bg-blue-500 border-blue-100 dark:border-blue-950' : 
                              'bg-amber-500 border-amber-100 dark:border-amber-950'
                            }`} />
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {hist.status}
                              </span>
                              <span className="text-[9px] text-slate-400 dark:text-slate-500">
                                {new Date(hist.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-[9px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-400" />
                              By: {hist.actorName}
                            </p>
                            {hist.note && (
                              <p className="italic text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/30 p-2 rounded-lg border border-slate-50 dark:border-slate-800 mt-1">
                                "{hist.note}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column (5 cols): Control Panel Form */}
                  <form onSubmit={handleUpdateComplaintSubmit} className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 lg:pl-6 pt-4 lg:pt-0">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <Save className="w-4 h-4 text-indigo-500" />
                      Dispatch / SLA Control
                    </h4>

                    {/* Status Select */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Workflow Status
                      </label>
                      <select
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved (Close Complaint)</option>
                      </select>
                    </div>

                    {/* Priority Select */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Dispatch Priority
                      </label>
                      <select
                        value={updatePriority}
                        onChange={(e) => setUpdatePriority(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>

                    {/* Action Remark / Note */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Administrative Note / Remarks
                      </label>
                      <textarea
                        value={updateNote}
                        onChange={(e) => setUpdateNote(e.target.value)}
                        rows={4}
                        placeholder="Add details, assign mechanic name, specify repair date, or reasons for closure..."
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden"
                      />
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-normal">
                        Note: Status and priority changes are saved to the history. If status changes, an automated email notification is instantly dispatched to the resident.
                      </p>
                    </div>

                    {/* Actions Row */}
                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(null)}
                        className="flex-1 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
                        style={{ minHeight: '38px' }}
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        disabled={submittingUpdate}
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-lg text-xs transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1"
                        style={{ minHeight: '38px' }}
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        {submittingUpdate ? 'Saving...' : 'Save & Notify'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
