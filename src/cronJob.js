import cron from 'node-cron';
import { updateCurrentWardForSubscriptions } from './jobs/updateCurrentWard.js';

// Run every 6 hours
cron.schedule('0 */6 * * *', async () => {
  await updateCurrentWardForSubscriptions();
});
