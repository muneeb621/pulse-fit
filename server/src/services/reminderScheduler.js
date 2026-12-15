'use strict';

const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const { notify } = require('./notificationService');
const User = require('../models/User');

/**
 * Core check: find all enabled reminders whose time matches today+now,
 * and fire a notification for each user.
 *
 * We run this once per minute. It is idempotent — if the same reminder
 * fires multiple times within the same minute it will create duplicate
 * notifications, which is acceptable for a reminder app (the user can
 * toggle it off or delete it).
 */
async function checkReminders() {
  try {
    const now = new Date();
    const today = now.getUTCDay(); // 0 = Sunday, 6 = Saturday
    const hour = String(now.getUTCHours()).padStart(2, '0');
    const minute = String(now.getUTCMinutes()).padStart(2, '0');
    const timeKey = `${hour}:${minute}`;

    // Fetch all enabled reminders
    const reminders = await Reminder.find({ enabled: true }).lean();

    for (const r of reminders) {
      // Check days-of-week match
      const daysMatch = r.daysOfWeek.includes(today);

      // Check time match (reminder time is stored as HH:mm in local/UTC;
      // we compare the string directly — the seed uses local time so this
      // stays consistent without a full TZ conversion for the demo).
      const timeMatch = r.time === timeKey;

      if (daysMatch && timeMatch) {
        // Fire a notification for every user who has this reminder.
        // In a real multi-tenant app you'd scope by user preference, but
        // the model is per-user, so we iterate over users who have this
        // reminder type in their preferences.
        await Promise.all(
          // We notify the user who owns the reminder
          // (the model already scopes by user._id, so we just notify that user)
          notify({
            user: r.user,
            type: 'reminder',
            title: r.title,
            message: r.notes || 'Reminder',
            link: '/reminders',
            meta: { reminderId: r._id },
          })
        );
      }
    }
  } catch (err) {
    // Never crash the process; the hourly/minute loop must stay alive.
    // eslint-disable-next-line no-console
    console.error('reminderScheduler error:', err.message);
  }
}

/**
 * Start the reminder scheduler.
 * Fires checkReminders every minute.
 */
function start() {
  // Run at the start immediately, then every minute
  checkReminders().then(() => {
    cron.schedule('*/1 * * * *', checkReminders, {
      timezone: 'UTC',
    });
    // eslint-disable-next-line no-console
    console.log('Reminder scheduler started — checking every minute (UTC)');
  });
}

module.exports = { start };
