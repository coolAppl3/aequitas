import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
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

export async function setCollectionUpdatedOnTimestampHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    collectionId: number;
    updatedOnTimestamp: number;
  }
): Promise<boolean> {
  const { collectionId, updatedOnTimestamp } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        collections
      SET
        updated_on_timestamp = ?
      WHERE
        collection_id = ?;`,
      [updatedOnTimestamp, collectionId]
    );

    const collectionUpdated: boolean = resultSetHeader.affectedRows > 0;

    if (!collectionUpdated) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: setCollectionUpdatedOnTimestampHelper.name,
        description: 'Failed to update updated_on_timestamp.',
      });
    }

    return collectionUpdated;
  } catch (err: unknown) {
    console.log(err);
    await logUnexpectedError({
      err,
      req,
      helperName: setCollectionUpdatedOnTimestampHelper.name,
    });

    return false;
  }
}
