import { Request } from 'express';
import { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';

export async function getCollectionDetailsForNewBillHelper(
  executor: PoolConnection,
  req: Request,
  data: {
    accountId: number;
    collectionId: number;
  }
): Promise<{
  bills_count: number;
  collection_exists: boolean;
} | null> {
  const { accountId, collectionId } = data;

  try {
    type CollectionDetails = {
      bills_count: number;
      collection_exists: boolean;
    };

    const [collectionRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        COUNT(*) AS bills_count,
        EXISTS (
          SELECT 1 FROM collections WHERE collection_id = :collectionId AND account_id = :accountId
        ) AS collection_exists
      FROM
        bills
      WHERE
        collection_id = :collectionId;`,
      { collectionId, accountId }
    );

    const collectionDetails = collectionRows[0] as CollectionDetails | undefined;

    if (!collectionDetails) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: getCollectionDetailsForNewBillHelper.name,
        description: 'Failed to fetch collection details.',
      });
    }

    return collectionDetails || null;
  } catch (err: unknown) {
    console.log(err);
    await logUnexpectedError({
      err,
      req,
      helperName: getCollectionDetailsForNewBillHelper.name,
    });
  }

  return null;
}
