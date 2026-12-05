import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { generateCryptoUuid } from '../util/randomGenerator';
import { Request, Response } from 'express';
import { logUnexpectedError } from '../logs/errorLogger';
import { MAX_COLLECTIONS_COUNT } from '../util/constants/collectionConstants';
import { generatePlaceHolders, isSqlError } from '../util/sql/sqlUtils';

export async function createCollectionService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    participantPublicAccountId: string | null;
    unregisteredParticipantName: string | null;
    title: string;
    currencyCode: string;
  }
): Promise<string | null> {
  const {
    accountId,
    participantPublicAccountId,
    unregisteredParticipantName,
    title,
    currencyCode,
  } = data;

  const collectionPublicId: string = generateCryptoUuid();
  const currentTimestamp: number = Date.now();

  try {
    type CollectionsStatistics = {
      collections_count: number;
    };

    const [collectionRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        COUNT(*)
      FROM
        collections
      WHERE
        account_id = ?
      FOR UPDATE;`,
      [accountId]
    );

    const collectionStatistics = collectionRows[0] as CollectionsStatistics | undefined;

    if (!collectionStatistics) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: createCollectionService.name,
        description: 'Failed to fetch collections count.',
      });

      return null;
    }

    if (collectionStatistics.collections_count === MAX_COLLECTIONS_COUNT) {
      res.status(403).json({
        message: 'Maximum number of collections owned reached.',
        reason: 'collectionsCountLimitReached',
      });
      return null;
    }

    await executor.execute<ResultSetHeader>(
      `INSERT INTO collections (
        collection_public_id,
        account_id,
        participant_public_account_id,
        unregistered_participant_name,
        title,
        currency_code,
        created_on_timestamp
      ) VALUES (${generatePlaceHolders(7)});`,
      [
        collectionPublicId,
        accountId,
        participantPublicAccountId,
        unregisteredParticipantName,
        title,
        currencyCode,
        currentTimestamp,
      ]
    );

    return collectionPublicId;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: createCollectionService.name,
        description: 'Attempted to send two responses.',
      });
      return null;
    }

    if (!isSqlError(err)) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err,
        req,
        serviceName: createCollectionService.name,
      });

      return null;
    }

    if (err.sqlMessage?.includes('collections_ibfk_3')) {
      res.status(400).json({ message: 'Invalid currency code', reason: 'invalidCurrencyCode' });
      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: createCollectionService.name,
    });

    return null;
  }
}
