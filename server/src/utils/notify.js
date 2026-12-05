import Notification from '../models/Notification.js';

// Creates an in-app notification for a user. Failures are logged, never thrown,
// so a notification problem never breaks the main request.
export default async function notify(userId, message, link = '') {
  try {
    await Notification.create({ user: userId, message, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
}
