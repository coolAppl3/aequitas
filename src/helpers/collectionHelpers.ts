import { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { Request } from 'express';

export async function verifyParticipantUuidHelper(
  executor: PoolConnection,
  req: Request,
  data: {
    participantPublicAccountId: string;
  }
): Promise<boolean> {
  const { participantPublicAccountId } = data;

  try {
    type AccountDetails = {
      account_exists: boolean;
    };

    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
      1 as account_exists
      FROM
        accounts
      WHERE
        public_account_id = ?;`,
      [participantPublicAccountId]
    );

    const accountDetails = accountRows[0] as AccountDetails | undefined;

    if (!accountDetails || !accountDetails.account_exists) {
      return false;
    }

    return true;
  } catch (err: unknown) {
    console.log(err);
    await logUnexpectedError({ err, req, helperName: verifyParticipantUuidHelper.name });

    return false;
  }
}
