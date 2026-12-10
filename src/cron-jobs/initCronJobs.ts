import cron from 'node-cron';
import {
  deleteStaleAccountVerificationRequestsCronJob,
  deleteUnverifiedAccountsCronJob,
} from './accountCronJobs';

export function initCronJobs(): void {
  // every minute
  cron.schedule('* * * * *', async () => {
    const currentTimestamp: number = Date.now();

    await deleteUnverifiedAccountsCronJob(currentTimestamp);
    await deleteStaleAccountVerificationRequestsCronJob(currentTimestamp);
  });

  console.log('CRON jobs started.');
}
