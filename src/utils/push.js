import webpush from 'web-push';
import { pool } from '../config/db.js';

export async function sendPushNotificationToUser(userId, notificationPayload) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM subscription WHERE user_id = $1',
      [userId]
    );

    for (const sub of rows) {
      const subscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      };

      try {
        await webpush.sendNotification(subscription, JSON.stringify(notificationPayload));
        console.log(`Push sent to user_id ${userId}`);
      } catch (err) {
        console.error(`Failed to send push to ${sub.endpoint}:`, err);
      }
    }
  } catch (err) {
    console.error(`Error querying subscriptions for user ${userId}:`, err);
  }
}
