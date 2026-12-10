import cron from 'node-cron';
import { deleteUnverifiedAccountsCronJob } from './accountCronJobs';

export function initCronJobs(): void {
  // every minute
  cron.schedule('* * * * *', async () => {
    const currentTimestamp: number = Date.now();

    await deleteUnverifiedAccountsCronJob(currentTimestamp);
  });

  console.log('CRON jobs started.');
}
