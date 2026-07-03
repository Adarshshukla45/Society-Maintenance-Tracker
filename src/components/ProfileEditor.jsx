/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Mail, Home, Phone } from 'lucide-react';

export default function ProfileEditor({ token, onSuccess, onCancel, addToast }) {
  const { user, updateUserInContext } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [flatNumber, setFlatNumber] = useState(user?.flatNumber || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      addToast('Name is required.', 'error');
      return;
    }
    if (user.role === 'resident' && !flatNumber.trim()) {
      addToast('Flat number is required.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          flatNumber: user.role === 'resident' ? flatNumber : undefined,
          phoneNumber
        })
      });

      if (res.ok) {
        const data = await res.json();
        updateUserInContext(data.user);
        addToast('Profile updated successfully!', 'success');
        onSuccess();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to update profile.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error while updating profile.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Email (Readonly) */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
          Email Address (Login ID - Unchangeable)
        </label>
        <div className="flex items-center gap-2.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 text-sm">
          <Mail className="w-4.5 h-4.5 shrink-0 text-slate-400" />
          <span>{user.email}</span>
        </div>
      </div>

      {/* Name */}
      <div>
        <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
          Full Name
        </label>
        <input
          id="prof-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. John Doe"
          className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
        />
      </div>

      {/* Flat Number (Resident only) */}
      {user.role === 'resident' && (
        <div>
          <label htmlFor="prof-flat" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Flat / Door Number
          </label>
          <div className="relative">
            <input
              id="prof-flat"
              type="text"
              required
              value={flatNumber}
              onChange={(e) => setFlatNumber(e.target.value)}
              placeholder="e.g. Block A, Apartment 102"
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
            <Home className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3.5" />
          </div>
        </div>
      )}

      {/* Phone Number */}
      <div>
        <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
          Phone Number / Intercom
        </label>
        <div className="relative">
          <input
            id="prof-phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="e.g. +1 555-0199"
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
          <Phone className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3.5" />
        </div>
      </div>

      {/* Footer controls */}
      <div className="flex justify-end gap-3 pt-3 border-t border-slate-50 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          style={{ minHeight: '44px' }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer"
          style={{ minHeight: '44px' }}
        >
          {submitting ? 'Updating...' : 'Save Profile Details'}
        </button>
      </div>
    </form>
  );
}
