/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { UploadCloud, Trash2 } from 'lucide-react';

const CATEGORIES = ['Plumbing', 'Electrical', 'Security', 'Cleanliness', 'Carpentry', 'Others'];

export default function ComplaintForm({ token, onSuccess, onCancel, addToast }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [photo, setPhoto] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const fileInputRef = useRef(null);

  const processFile = (file) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (PNG, JPG, JPEG).', 'error');
      return;
    }

    // Validate size (max 5MB for base64 storage)
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image is too large. Please select an image smaller than 5MB.', 'error');
      return;
    }

    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
      }
    };
    reader.onerror = () => {
      addToast('Failed to read photo file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleRemovePhoto = () => {
    setPhoto(null);
    setPhotoName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      addToast('Please specify a complaint title.', 'error');
      return;
    }
    if (!description.trim()) {
      addToast('Please write a complaint description.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category,
          photo
        })
      });

      if (res.ok) {
        addToast('Complaint submitted successfully! Admins have been notified.', 'success');
        onSuccess();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to submit complaint.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error while filing complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="comp-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Complaint Summary / Title *
          </label>
          <input
            id="comp-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Water leak in kitchen ceiling, lift B stuck"
            className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>

        {/* Category & Photo Drag-Drop row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category */}
          <div>
            <label htmlFor="comp-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Category / Maintenance Dept *
            </label>
            <select
              id="comp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} Maintenance
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 leading-normal">
              Selecting the appropriate category ensures the respective administration staff is assigned automatically.
            </p>
          </div>

          {/* Photo upload dropzone */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Attachment Photo (Optional)
            </label>

            {!photo ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`border-2 border-dashed rounded-xl p-3 text-center flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
                style={{ minHeight: '110px' }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <UploadCloud className="w-6 h-6 text-slate-400 dark:text-slate-500 mb-1" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Drag and drop or <span className="text-indigo-600 dark:text-indigo-400 underline">browse</span>
                </p>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Supports PNG, JPG (Max 5MB)
                </p>
              </div>
            ) : (
              <div className="border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/40">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200/50 dark:border-slate-700 shrink-0">
                    <img
                      src={photo}
                      alt="Complaint Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                      {photoName || 'attachment.jpg'}
                    </p>
                    <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                      Ready to upload
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  style={{ minWidth: '32px', minHeight: '32px' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="comp-desc" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Detailed Description *
          </label>
          <textarea
            id="comp-desc"
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please provide exact details about the maintenance issue. (e.g. Block/Flat, specific room, times the issue occurs, any secondary damage being caused, etc.)"
            className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-3 border-t border-slate-50 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          style={{ minHeight: '44px' }}
        >
          Close Form
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs shadow-sm shadow-indigo-100 dark:shadow-none transition-all cursor-pointer flex items-center gap-1.5"
          style={{ minHeight: '44px' }}
        >
          {submitting ? 'Submitting Complaint...' : 'Submit Maintenance Request'}
        </button>
      </div>
    </form>
  );
}
