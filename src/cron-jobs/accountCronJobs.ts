import { dbPool } from '../db/db';
import { ACCOUNT_VERIFICATION_WINDOW } from '../util/constants/accountConstants';

export async function deleteUnverifiedAccountsCronJob(currentTimestamp: number): Promise<void> {
  try {
    await dbPool.execute(
      `DELETE FROM
        accounts
      WHERE
        is_verified = ? AND
        ? - created_on_timestamp >= ?;`,
      [false, currentTimestamp, ACCOUNT_VERIFICATION_WINDOW]
    );
  } catch (err: unknown) {
    console.log(err);
  }
}
