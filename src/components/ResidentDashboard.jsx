/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ComplaintForm from './ComplaintForm.jsx';
import NoticeBoard from './NoticeBoard.jsx';
import {
  FileText, Plus, Clock, CheckCircle2, History,
  FileSpreadsheet, Image as ImageIcon, ChevronRight,
  Calendar, Eye, Info, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ResidentDashboard({
  token,
  addToast,
  showProfileEditor,
  onCloseProfileEditor
}) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    fetchComplaints();
  }, [token]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/complaints', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setComplaints(data.complaints || []);
      } else {
        addToast('Failed to load your complaints.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error loading complaints.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Stats calculation
  const total = complaints.length;
  const pending = complaints.filter(c => c.status !== 'Resolved').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  const filteredComplaints = complaints.filter(c => {
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchStatus && matchCategory;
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
      case 'High': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-100 dark:border-rose-900/40';
      case 'Medium': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-100 dark:border-amber-900/40';
      case 'Low': return 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-100 dark:border-slate-800';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-6 sm:py-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-sans font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight">
              Resident Dashboard
            </h2>
            <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Welcome back, <strong className="text-slate-700 dark:text-slate-200">{user?.name}</strong>. Manage your apartment maintenance tasks.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="sm:self-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-100 dark:shadow-none transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            style={{ minHeight: '44px' }}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            File New Complaint
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Raised Requests</p>
              <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{total}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">In Progress / Open</p>
              <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{pending}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-xs">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Resolved</p>
              <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white">{resolved}</h3>
            </div>
          </div>
        </div>

        {/* Core Layout Grid: Notice Board Left/Right, Complaints Main */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          
          {/* Notice Board Widget */}
          <div className="lg:col-span-1">
            <NoticeBoard token={token} addToast={addToast} />
          </div>

          {/* Complaints List and Filters (Main side) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden p-5 sm:p-6 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
                <div>
                  <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base">
                    My Complaints History
                  </h3>
                  <p className="font-sans text-xs text-slate-500 dark:text-slate-400">
                    Track details, priority, and progress history of your reported concerns.
                  </p>
                </div>

                {/* Filter Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                  <div>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
                    >
                      <option value="All">All Categories</option>
                      <option value="Plumbing">Plumbing</option>
                      <option value="Electrical">Electrical</option>
                      <option value="Security">Security</option>
                      <option value="Cleanliness">Cleanliness</option>
                      <option value="Carpentry">Carpentry</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Complaints Container */}
              <div className="pt-4 divide-y divide-slate-50 dark:divide-slate-800/50">
                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <div className="w-6 h-6 border-2 border-indigo-600 dark:border-indigo-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-xs font-sans">Connecting to server...</p>
                  </div>
                ) : filteredComplaints.length === 0 ? (
                  <div className="py-16 text-center flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <FileSpreadsheet className="w-12 h-12 stroke-[1.2] mb-3 text-slate-300 dark:text-slate-700" />
                    <p className="text-sm font-semibold">No complaints found</p>
                    <p className="text-xs max-w-xs mt-1">
                      {complaints.length === 0
                        ? "You haven't filed any maintenance concerns yet."
                        : "No reports match your current filter parameters."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredComplaints.map((comp) => (
                      <motion.div
                        key={comp.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="group p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/10 rounded-xl transition-all border border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row gap-4 justify-between items-start"
                      >
                        <div className="space-y-2 flex-1 min-w-0">
                          {/* Top Row: Category, Priority, and Status badge */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                              {comp.category}
                            </span>
                            <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getPriorityColor(comp.priority)}`}>
                              {comp.priority} Priority
                            </span>
                            <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(comp.status)}`}>
                              {comp.status}
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white leading-tight">
                            {comp.title}
                          </h4>

                          {/* Description snippet */}
                          <p className="font-sans text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {comp.description}
                          </p>

                          {/* Footer details: Date & Attachments indicator */}
                          <div className="flex items-center gap-3.5 pt-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              Filed on {new Date(comp.createdAt).toLocaleDateString()}
                            </span>
                            {comp.photo && (
                              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                                <ImageIcon className="w-3.5 h-3.5" />
                                Photo attached
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Interactive View Details button */}
                        <button
                          onClick={() => setSelectedComplaint(comp)}
                          className="sm:self-center shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer bg-white dark:bg-slate-900"
                          style={{ minHeight: '36px' }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Track Progress
                          <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MODAL: File New Complaint */}
        <AnimatePresence>
          {showAddModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAddModal(false)}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              />

              {/* Modal Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base">
                      File a New Maintenance Complaint
                    </h3>
                    <p className="font-sans text-xs text-slate-400 dark:text-slate-500">
                      Please enter accurate details to help our admin team process this quickly.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    style={{ minWidth: '32px', minHeight: '32px' }}
                  >
                    ✕
                  </button>
                </div>

                <ComplaintForm
                  token={token}
                  onSuccess={() => {
                    setShowAddModal(false);
                    fetchComplaints();
                  }}
                  onCancel={() => setShowAddModal(false)}
                  addToast={addToast}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: Track Progress / Complaint History Details */}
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
                className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-3xl w-full p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                        {selectedComplaint.category}
                      </span>
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(selectedComplaint.status)}`}>
                        {selectedComplaint.status}
                      </span>
                    </div>
                    <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base mt-1">
                      {selectedComplaint.title}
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

                {/* Complaint Body */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                        Detailed Description
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-3.5 rounded-xl whitespace-pre-wrap">
                        {selectedComplaint.description}
                      </p>
                    </div>

                    {selectedComplaint.photo && (
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                          Attachment image
                        </h4>
                        <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden max-h-[180px] flex items-center justify-center bg-slate-100">
                          <img
                            src={selectedComplaint.photo}
                            alt="Attached"
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Timeline / Status History */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5">
                      <History className="w-4 h-4 text-indigo-500" />
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Complaint Status History
                      </h4>
                    </div>

                    {/* Timeline visualization */}
                    <div className="relative border-l border-slate-100 dark:border-slate-800 pl-4 ml-1.5 space-y-4 py-1">
                      {selectedComplaint.statusHistory.map((hist, index) => (
                        <div key={hist.id || index} className="relative">
                          {/* Indicator dot */}
                          <div className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 ${
                            hist.status === 'Resolved' ? 'bg-emerald-500 border-emerald-100 dark:border-emerald-950' : 
                            hist.status === 'In Progress' ? 'bg-blue-500 border-blue-100 dark:border-blue-950' : 
                            'bg-amber-500 border-amber-100 dark:border-amber-950'
                          }`} />

                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                Status: {hist.status}
                              </span>
                              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                                {new Date(hist.timestamp).toLocaleDateString()} {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-400" />
                              Action by: <strong className="font-semibold text-slate-600 dark:text-slate-300">{hist.actorName}</strong>
                            </p>

                            {hist.note && (
                              <p className="text-xs italic text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/30 p-2 rounded-lg border border-slate-50 dark:border-slate-800 mt-1.5">
                                "{hist.note}"
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Modal footer action */}
                <div className="flex justify-end pt-3 border-t border-slate-50 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedComplaint(null)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                    style={{ minHeight: '38px' }}
                  >
                    Close History Tracking
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
