'use strict';

const Notification = require('../models/Notification');
const User = require('../models/User');

const PREF_BY_TYPE = {
  goal: 'goalAchievements',
  follower: 'social',
  reply: 'social',
  like: 'social',
  workout: 'workoutReminders',
  reminder: 'workoutReminders',
};

/**
 * Create an in-app notification, honouring the user's notification preferences.
 * Never throws — notification failures must not break the primary action.
 */
async function notify({ user, type = 'system', title, message = '', link = '', meta = {} }) {
  try {
    const pref = PREF_BY_TYPE[type];
    if (pref) {
      const recipient = await User.findById(user).select('notifications').lean();
      if (!recipient) return null;
      if (recipient.notifications && recipient.notifications[pref] === false) return null;
    }
    return await Notification.create({ user, type, title, message, link, meta });
  } catch (_err) {
    return null;
  }
}

module.exports = { notify };
