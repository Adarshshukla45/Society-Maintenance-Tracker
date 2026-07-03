/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './server/db.js';
import { sendNotificationEmail, emailTemplates } from './server/mailer.js';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'society-maintenance-secret-key-9988';

async function startServer() {
  const app = express();

  // Increase limit for Base64 image uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Middleware: Auth Token Verification
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Access token is missing.' });
      return;
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        res.status(403).json({ error: 'Token is invalid or expired.' });
        return;
      }
      req.user = decoded;
      next();
    });
  };

  // Middleware: Admin Only Route Guard
  const requireAdmin = (req, res, next) => {
    const user = req.user;
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied. Admins only.' });
      return;
    }
    next();
  };

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  // Register
  app.post('/api/auth/register', (req, res) => {
    try {
      const { name, email, password, role, flatNumber, phoneNumber } = req.body;

      if (!name || !email || !password || !role) {
        res.status(400).json({ error: 'Name, email, password, and role are required.' });
        return;
      }

      if (role === 'resident' && !flatNumber) {
        res.status(400).json({ error: 'Flat number is required for Residents.' });
        return;
      }

      // Check if email already exists
      const existingUser = db.getUserByEmail(email);
      if (existingUser) {
        res.status(400).json({ error: 'An account with this email already exists.' });
        return;
      }

      // Hash password
      const passwordHash = bcrypt.hashSync(password, 10);

      // Save user
      const newUser = db.createUser(
        {
          name,
          email,
          role,
          flatNumber: role === 'resident' ? flatNumber : undefined,
          phoneNumber: phoneNumber || undefined,
        },
        passwordHash
      );

      // Generate JWT
      const token = jwt.sign(
        { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'Account registered successfully.',
        token,
        user: newUser,
      });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Server error during registration.' });
    }
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = db.getUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const passwordHash = db.getPasswordHash(user.id);
      if (!passwordHash || !bcrypt.compareSync(password, passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(200).json({
        message: 'Login successful.',
        token,
        user,
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Server error during login.' });
    }
  });

  // Get current logged in user details
  app.get('/api/auth/me', authenticateToken, (req, res) => {
    try {
      const tokenUser = req.user;
      const user = db.getUserById(tokenUser.id);
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      res.status(200).json({ user });
    } catch (err) {
      res.status(500).json({ error: 'Server error.' });
    }
  });

  // ==========================================
  // PROFILE ENDPOINTS
  // ==========================================

  app.put('/api/profile', authenticateToken, (req, res) => {
    try {
      const tokenUser = req.user;
      const { name, flatNumber, phoneNumber } = req.body;

      const user = db.getUserById(tokenUser.id);
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }

      const updated = db.updateUser(tokenUser.id, {
        name: name || user.name,
        flatNumber: user.role === 'resident' ? (flatNumber || user.flatNumber) : undefined,
        phoneNumber: phoneNumber || user.phoneNumber,
      });

      res.status(200).json({
        message: 'Profile updated successfully.',
        user: updated,
      });
    } catch (err) {
      console.error('Profile update error:', err);
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  // ==========================================
  // COMPLAINTS ENDPOINTS
  // ==========================================

  // Create Complaint (Resident)
  app.post('/api/complaints', authenticateToken, (req, res) => {
    try {
      const tokenUser = req.user;
      const { title, description, category, photo } = req.body;

      if (!title || !description || !category) {
        res.status(400).json({ error: 'Title, description, and category are required.' });
        return;
      }

      const user = db.getUserById(tokenUser.id);
      if (!user) {
        res.status(404).json({ error: 'Resident user not found.' });
        return;
      }

      const complaint = db.createComplaint({
        title,
        description,
        category,
        photo: photo || undefined,
        createdBy: user.id,
        createdByName: user.name,
        flatNumber: user.flatNumber || 'N/A',
      });

      res.status(201).json({
        message: 'Complaint raised successfully.',
        complaint,
      });
    } catch (err) {
      console.error('Complaint creation error:', err);
      res.status(500).json({ error: 'Failed to create complaint.' });
    }
  });

  // View all complaints (Admins see all, residents see only their own)
  app.get('/api/complaints', authenticateToken, (req, res) => {
    try {
      const tokenUser = req.user;
      const allComplaints = db.getComplaints();

      if (tokenUser.role === 'admin') {
        res.status(200).json({ complaints: allComplaints });
      } else {
        const filtered = allComplaints.filter(c => c.createdBy === tokenUser.id);
        res.status(200).json({ complaints: filtered });
      }
    } catch (err) {
      console.error('Get complaints error:', err);
      res.status(500).json({ error: 'Failed to fetch complaints.' });
    }
  });

  // Get single complaint by ID
  app.get('/api/complaints/:id', authenticateToken, (req, res) => {
    try {
      const tokenUser = req.user;
      const complaint = db.getComplaintById(req.params.id);

      if (!complaint) {
        res.status(404).json({ error: 'Complaint not found.' });
        return;
      }

      // Safeguard: residents should only view their own
      if (tokenUser.role !== 'admin' && complaint.createdBy !== tokenUser.id) {
        res.status(403).json({ error: 'Access denied to this complaint.' });
        return;
      }

      res.status(200).json({ complaint });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch complaint.' });
    }
  });

  // Update complaint status & priority (Admin Only)
  app.put('/api/complaints/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const tokenUser = req.user;
      const { status, priority, note } = req.body;

      const oldComplaint = db.getComplaintById(req.params.id);
      if (!oldComplaint) {
        res.status(404).json({ error: 'Complaint not found.' });
        return;
      }

      const updatedComplaint = db.updateComplaint(req.params.id, {
        status,
        priority,
        note,
        actorName: tokenUser.name,
      });

      if (!updatedComplaint) {
        res.status(500).json({ error: 'Failed to update complaint.' });
        return;
      }

      // Send email notification to resident about the status update
      const residentUser = db.getUserById(updatedComplaint.createdBy);
      if (residentUser && residentUser.email && status && status !== oldComplaint.status) {
        const emailHtml = emailTemplates.complaintStatusChanged(
          residentUser.name,
          updatedComplaint.title,
          oldComplaint.status,
          status,
          note
        );
        // Fire & Forget email dispatch to keep API response instantaneous
        sendNotificationEmail(
          residentUser.email,
          `Status Update: ${updatedComplaint.title}`,
          emailHtml
        ).catch(err => console.error('Email send failure:', err));
      }

      res.status(200).json({
        message: 'Complaint updated successfully.',
        complaint: updatedComplaint,
      });
    } catch (err) {
      console.error('Update complaint error:', err);
      res.status(500).json({ error: 'Failed to update complaint.' });
    }
  });

  // ==========================================
  // NOTICE BOARD ENDPOINTS
  // ==========================================

  // View notices (Accessible to both)
  app.get('/api/notices', authenticateToken, (req, res) => {
    try {
      const notices = db.getNotices();
      res.status(200).json({ notices });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch notices.' });
    }
  });

  // Post Notice (Admin Only)
  app.post('/api/notices', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const tokenUser = req.user;
      const { title, content, isImportant } = req.body;

      if (!title || !content) {
        res.status(400).json({ error: 'Title and content are required.' });
        return;
      }

      const newNotice = db.createNotice({
        title,
        content,
        isImportant: !!isImportant,
        createdBy: tokenUser.id,
        createdByName: tokenUser.name,
      });

      // If marked important, send email notification to all resident users
      if (newNotice.isImportant) {
        const residents = db.getUsers().filter(u => u.role === 'resident');
        residents.forEach(resident => {
          if (resident.email) {
            const emailHtml = emailTemplates.newImportantNotice(
              resident.name,
              newNotice.title,
              newNotice.content
            );
            sendNotificationEmail(
              resident.email,
              `⚠️ Society Notice: ${newNotice.title}`,
              emailHtml
            ).catch(err => console.error('Notice email send failure:', err));
          }
        });
      }

      res.status(201).json({
        message: 'Notice posted successfully.',
        notice: newNotice,
      });
    } catch (err) {
      console.error('Post notice error:', err);
      res.status(500).json({ error: 'Failed to post notice.' });
    }
  });

  // Delete Notice (Admin Only)
  app.delete('/api/notices/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
      const success = db.deleteNotice(req.params.id);
      if (!success) {
        res.status(404).json({ error: 'Notice not found.' });
        return;
      }
      res.status(200).json({ message: 'Notice deleted successfully.' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete notice.' });
    }
  });

  // ==========================================
  // ADMIN ANALYTICS & SETTINGS ENDPOINTS
  // ==========================================

  // Dashboard Analytics (Admin Only)
  app.get('/api/admin/analytics', authenticateToken, requireAdmin, (req, res) => {
    try {
      const complaints = db.getComplaints();
      
      const total = complaints.length;
      const open = complaints.filter(c => c.status === 'Open').length;
      const inProgress = complaints.filter(c => c.status === 'In Progress').length;
      const resolved = complaints.filter(c => c.status === 'Resolved').length;
      const overdue = complaints.filter(c => c.isOverdue).length;

      const byCategory = {
        Plumbing: 0,
        Electrical: 0,
        Security: 0,
        Cleanliness: 0,
        Carpentry: 0,
        Others: 0,
      };

      complaints.forEach(c => {
        if (byCategory[c.category] !== undefined) {
          byCategory[c.category]++;
        } else {
          byCategory['Others']++;
        }
      });

      res.status(200).json({
        analytics: {
          total,
          open,
          inProgress,
          resolved,
          overdue,
          byCategory,
        },
      });
    } catch (err) {
      console.error('Analytics error:', err);
      res.status(500).json({ error: 'Failed to fetch analytics.' });
    }
  });

  // Get / Update overdue settings (Admin Only)
  app.get('/api/admin/settings', authenticateToken, requireAdmin, (req, res) => {
    try {
      const overdueThresholdDays = db.getOverdueThreshold();
      res.status(200).json({ overdueThresholdDays });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch settings.' });
    }
  });

  app.put('/api/admin/settings', authenticateToken, requireAdmin, (req, res) => {
    try {
      const { overdueThresholdDays } = req.body;
      if (overdueThresholdDays === undefined || isNaN(parseInt(overdueThresholdDays, 10))) {
        res.status(400).json({ error: 'A valid number of days is required.' });
        return;
      }

      const updated = db.updateOverdueThreshold(parseInt(overdueThresholdDays, 10));
      res.status(200).json({
        message: 'Settings updated successfully.',
        overdueThresholdDays: updated,
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update settings.' });
    }
  });

  // ==========================================
  // VITE DEV & PRODUCTION STATIC FILE SERVING
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    console.log('🔧 Starting Vite in development mode as middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('🚀 Serving built assets in production mode...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('🔥 Server start crashed:', err);
});
