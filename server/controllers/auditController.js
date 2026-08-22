/* ==========================================================================
   DAYFLOW HRMS - Audit Logs & Notifications Controller
   ========================================================================== */

import { db } from '../db.js';

export async function getAuditLogs(req, res) {
  try {
    const logs = db.prepare(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100`).all();
    return res.status(200).json({ success: true, logs });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve audit logs.' });
  }
}

export async function getNotifications(req, res) {
  try {
    const notifs = db.prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`).all(req.user.id);
    const unreadCount = db.prepare(`SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ? AND is_read = 0`).get(req.user.id).cnt;

    return res.status(200).json({
      success: true,
      notifications: notifs,
      unreadCount
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch notifications.' });
  }
}

export async function markNotificationRead(req, res) {
  try {
    const { id } = req.params;
    if (id === 'all') {
      db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(req.user.id);
    } else {
      db.prepare(`UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`).run(id, req.user.id);
    }
    return res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update notification.' });
  }
}
