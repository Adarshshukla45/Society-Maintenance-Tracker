/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import nodemailer from 'nodemailer';

// Lazy initialized transporter
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    try {
      transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user,
          pass,
        },
      });
      console.log('✅ SMTP Mailer initialized successfully.');
      return transporter;
    } catch (err) {
      console.error('❌ Failed to initialize SMTP mailer:', err);
    }
  }
  return null;
}

export async function sendNotificationEmail(to, subject, htmlContent) {
  const smtpTransporter = getTransporter();

  if (smtpTransporter) {
    try {
      const fromEmail = process.env.SMTP_FROM || 'noreply@societytracker.com';
      await smtpTransporter.sendMail({
        from: `"Society Maintenance Tracker" <${fromEmail}>`,
        to,
        subject,
        html: htmlContent,
      });
      console.log(`✉️ Email sent via SMTP to ${to}: "${subject}"`);
      return { success: true, method: 'SMTP' };
    } catch (err) {
      console.error(`❌ SMTP send failed to ${to}, falling back to console log:`, err);
    }
  }

  // Beautiful fallback logger for preview environments
  console.log(`
================================================================================
📧 DEMO EMAIL NOTIFICATION SIMULATION
================================================================================
To:      ${to}
Subject: ${subject}
Date:    ${new Date().toLocaleString()}

Content:
${htmlContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}
================================================================================
  `);
  
  return { success: true, method: 'CONSOLE_SIMULATION' };
}

// Pre-defined HTML templates for our notifications
export const emailTemplates = {
  complaintStatusChanged: (residentName, complaintTitle, oldStatus, newStatus, note) => {
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #4f46e5; margin-bottom: 20px;">Complaint Status Update</h2>
        <p>Dear <strong>${residentName}</strong>,</p>
        <p>The status of your maintenance complaint "<strong>${complaintTitle}</strong>" has changed:</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-left: 4px solid #4f46e5; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 5px 0;"><strong>Previous Status:</strong> ${oldStatus}</p>
          <p style="margin: 5px 0;"><strong>New Status:</strong> <span style="color: ${newStatus === 'Resolved' ? '#16a34a' : '#2563eb'}; font-weight: bold;">${newStatus}</span></p>
          ${note ? `<p style="margin: 5px 0; margin-top: 10px;"><strong>Admin Remarks:</strong> <em>"${note}"</em></p>` : ''}
        </div>

        <p>You can track the full status history of this complaint by logging into the Society Maintenance Tracker dashboard.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b; text-align: center;">This is an automated notification from your Apartment Society Administration.</p>
      </div>
    `;
  },

  newImportantNotice: (residentName, noticeTitle, noticeContent) => {
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #dc2626; margin-bottom: 20px;">⚠️ Important Society Announcement</h2>
        <p>Dear <strong>${residentName}</strong>,</p>
        <p>An important new notice has been pinned on the Society Notice Board:</p>
        
        <div style="background-color: #fffbeb; padding: 15px; border-left: 4px solid #d97706; margin: 20px 0; border-radius: 4px;">
          <h3 style="margin-top: 0; color: #d97706;">${noticeTitle}</h3>
          <p style="white-space: pre-line; color: #451a03;">${noticeContent}</p>
        </div>

        <p>Please log in to the Society Maintenance Tracker to view all current active notices.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b; text-align: center;">This is an automated notification from your Apartment Society Administration.</p>
      </div>
    `;
  }
};
