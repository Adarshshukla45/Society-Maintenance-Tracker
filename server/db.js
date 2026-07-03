/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure database file exists
function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const defaultDb = {
      users: [
        // Default Admin account for testing out-of-the-box
        {
          id: 'admin-1',
          name: 'Admin Manager',
          email: 'admin@society.com',
          role: 'admin',
          phoneNumber: '+15551234',
          createdAt: new Date().toISOString()
        },
        // Default Resident account for testing
        {
          id: 'resident-1',
          name: 'John Doe',
          email: 'resident@society.com',
          role: 'resident',
          flatNumber: 'B-402',
          phoneNumber: '+15559876',
          createdAt: new Date().toISOString()
        }
      ],
      passwords: {
        // Hashed password for 'admin123'
        'admin-1': '$2a$10$O94D7x67B7WvLgA8YFvLXeRErX0977N9A4IofHpx2.77n.R8/uF6.', // admin123
        // Hashed password for 'resident123'
        'resident-1': '$2a$10$WqBqX6eO5zG4i9qN17w03enH0yH7m3CgC9O4z9lTox3.Uu16I6yQ.' // resident123
      },
      complaints: [
        {
          id: 'comp-1',
          title: 'Water Leakage in Kitchen Ceiling',
          description: 'There is water dripping from the kitchen ceiling, possibly from flat B-502. It is starting to damage the cabinets.',
          category: 'Plumbing',
          status: 'In Progress',
          priority: 'High',
          createdBy: 'resident-1',
          createdByName: 'John Doe',
          flatNumber: 'B-402',
          statusHistory: [
            {
              id: 'hist-1',
              status: 'Open',
              note: 'Complaint raised',
              actorName: 'John Doe',
              timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
            },
            {
              id: 'hist-2',
              status: 'In Progress',
              note: 'Plumber assigned to inspect the leakage.',
              actorName: 'Admin Manager',
              timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
        },
        {
          id: 'comp-2',
          title: 'Elevator B Button Malfunction',
          description: 'The button for ground floor in Elevator B is not responding. Residents are stuck waiting.',
          category: 'Electrical',
          status: 'Open',
          priority: 'Medium',
          createdBy: 'resident-1',
          createdByName: 'John Doe',
          flatNumber: 'B-402',
          statusHistory: [
            {
              id: 'hist-3',
              status: 'Open',
              note: 'Reported Ground floor button issues.',
              actorName: 'John Doe',
              timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
        },
        {
          id: 'comp-overdue-demo',
          title: 'Main Entrance Security Light Broken',
          description: 'The main gate floodlight has been flickering and is now completely out. Security hazard at night.',
          category: 'Security',
          status: 'Open',
          priority: 'High',
          createdBy: 'resident-1',
          createdByName: 'John Doe',
          flatNumber: 'B-402',
          statusHistory: [
            {
              id: 'hist-4',
              status: 'Open',
              note: 'Main entrance security gate lighting down.',
              actorName: 'John Doe',
              timestamp: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString() // 8 days ago (overdue!)
            }
          ],
          createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
        }
      ],
      notices: [
        {
          id: 'notice-1',
          title: 'Scheduled Power Outage for Maintenance',
          content: 'Dear Residents, please note there will be a scheduled power outage on Saturday from 10:00 AM to 02:00 PM for lift maintenance and generator servicing.',
          isImportant: true,
          createdBy: 'admin-1',
          createdByName: 'Admin Manager',
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
        },
        {
          id: 'notice-2',
          title: 'Annual Society General Meeting (AGM)',
          content: 'The Annual Society General Meeting will be held in the Club House on Sunday, July 15th at 5:00 PM. All members are requested to attend.',
          isImportant: false,
          createdBy: 'admin-1',
          createdByName: 'Admin Manager',
          createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
        }
      ],
      settings: {
        overdueThresholdDays: 5 // Default threshold
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf-8');
  }
}

// Initialize database right away
initDb();

function readDb() {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to read db.json, returning empty structure', err);
    return { users: [], passwords: {}, complaints: [], notices: [], settings: { overdueThresholdDays: 5 } };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write db.json', err);
  }
}

export const db = {
  // User operations
  getUsers: () => readDb().users,
  
  getUserById: (id) => {
    return readDb().users.find(u => u.id === id);
  },
  
  getUserByEmail: (email) => {
    return readDb().users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  createUser: (user, passwordHash) => {
    const data = readDb();
    const newUser = {
      ...user,
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    data.users.push(newUser);
    data.passwords[newUser.id] = passwordHash;
    writeDb(data);
    return newUser;
  },

  updateUser: (id, updates) => {
    const data = readDb();
    const userIndex = data.users.findIndex(u => u.id === id);
    if (userIndex === -1) return null;
    
    data.users[userIndex] = {
      ...data.users[userIndex],
      ...updates
    };
    writeDb(data);
    return data.users[userIndex];
  },

  getPasswordHash: (userId) => {
    return readDb().passwords[userId];
  },

  // Complaint operations
  getComplaints: () => {
    const data = readDb();
    const thresholdDays = data.settings.overdueThresholdDays;
    
    // Add isOverdue field dynamically based on age and status
    return data.complaints.map(complaint => {
      let isOverdue = false;
      if (complaint.status !== 'Resolved') {
        const createdDate = new Date(complaint.createdAt);
        const diffTime = Math.abs(Date.now() - createdDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        isOverdue = diffDays > thresholdDays;
      }
      return {
        ...complaint,
        isOverdue
      };
    });
  },

  getComplaintById: (id) => {
    const complaints = db.getComplaints();
    return complaints.find(c => c.id === id) || null;
  },

  createComplaint: (complaint) => {
    const data = readDb();
    const id = 'comp_' + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();
    
    const newComplaint = {
      ...complaint,
      id,
      status: 'Open',
      priority: 'Medium', // Default priority
      statusHistory: [
        {
          id: 'hist_' + Math.random().toString(36).substr(2, 9),
          status: 'Open',
          note: 'Complaint registered successfully.',
          actorName: complaint.createdByName,
          timestamp: now
        }
      ],
      createdAt: now,
      updatedAt: now
    };
    
    data.complaints.push(newComplaint);
    writeDb(data);
    return newComplaint;
  },

  updateComplaint: (id, updates) => {
    const data = readDb();
    const idx = data.complaints.findIndex(c => c.id === id);
    if (idx === -1) return null;
    
    const complaint = data.complaints[idx];
    const now = new Date().toISOString();
    
    let statusChanged = false;
    let priorityChanged = false;
    
    if (updates.status && updates.status !== complaint.status) {
      complaint.status = updates.status;
      statusChanged = true;
    }
    
    if (updates.priority && updates.priority !== complaint.priority) {
      complaint.priority = updates.priority;
      priorityChanged = true;
    }
    
    if (statusChanged || updates.note) {
      complaint.statusHistory.push({
        id: 'hist_' + Math.random().toString(36).substr(2, 9),
        status: complaint.status,
        note: updates.note || (statusChanged ? `Status updated to ${complaint.status}.` : undefined),
        actorName: updates.actorName,
        timestamp: now
      });
    }
    
    complaint.updatedAt = now;
    data.complaints[idx] = complaint;
    writeDb(data);
    
    // Return with calculated isOverdue
    return db.getComplaintById(id);
  },

  // Notice board operations
  getNotices: () => {
    // Return sorted so that important/pinned notices are on top, then newest
    const data = readDb();
    return [...data.notices].sort((a, b) => {
      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  },

  createNotice: (notice) => {
    const data = readDb();
    const newNotice = {
      ...notice,
      id: 'ntc_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    data.notices.push(newNotice);
    writeDb(data);
    return newNotice;
  },

  deleteNotice: (id) => {
    const data = readDb();
    const filterNotices = data.notices.filter(n => n.id !== id);
    if (filterNotices.length === data.notices.length) return false;
    data.notices = filterNotices;
    writeDb(data);
    return true;
  },

  // Settings
  getOverdueThreshold: () => readDb().settings.overdueThresholdDays,
  
  updateOverdueThreshold: (days) => {
    const data = readDb();
    data.settings.overdueThresholdDays = days;
    writeDb(data);
    return days;
  }
};
