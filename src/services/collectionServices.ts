import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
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
        created_on_timestamp,
        updated_on_timestamp
      ) VALUES (${generatePlaceHolders(8)});`,
      [
        collectionPublicId,
        accountId,
        participantPublicAccountId,
        unregisteredParticipantName,
        title,
        currencyCode,
        currentTimestamp,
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

export async function updateCollectionTitleService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    collectionId: number;
    newTitle: string;
  }
): Promise<boolean> {
  const { accountId, collectionId, newTitle } = data;

  try {
    type CollectionDetails = {
      title: string;
    };

    const [collectionRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        title
      FROM
        collections
      WHERE
        collection_id = ? AND
        account_id = ?;`,
      [collectionId, accountId]
    );

    const collectionDetails = collectionRows[0] as CollectionDetails | undefined;

    if (!collectionDetails) {
      res.status(404).json({ message: 'Collection not found.', reason: 'collectionNotFound' });
      return false;
    }

    if (newTitle === collectionDetails.title) {
      res
        .status(403)
        .json({ message: 'Collection already has this title set.', reason: 'identicalTitle' });
      return false;
    }

    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        collections
      SET
        title = ?
      WHERE
        collection_id = ?;`,
      [newTitle, collectionId]
    );

    if (resultSetHeader.affectedRows === 0) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: updateCollectionTitleService.name,
        description: 'Failed to update collection title.',
      });

      return false;
    }

    return true;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: updateCollectionTitleService.name,
        description: 'Attempted to send two responses.',
      });
      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: updateCollectionTitleService.name,
    });

    return false;
  }
}

export async function updateCollectionCurrencyCodeService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    collectionId: number;
    newCurrencyCode: string;
  }
): Promise<boolean> {
  const { accountId, collectionId, newCurrencyCode } = data;

  try {
    type CollectionDetails = {
      currency_code: string;
    };

    const [collectionRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        currency_code
      FROM
        collections
      WHERE
        collection_id = ? AND
        account_id = ?;`,
      [collectionId, accountId]
    );

    const collectionDetails = collectionRows[0] as CollectionDetails | undefined;

    if (!collectionDetails) {
      res.status(404).json({ message: 'Collection not found.', reason: 'collectionNotFound' });
      return false;
    }

    if (newCurrencyCode === collectionDetails.currency_code) {
      res.status(403).json({
        message: 'Collection already has this currency code set.',
        reason: 'identicalTitle',
      });
      return false;
    }

    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        collections
      SET
        currency_code = ?
      WHERE
        collection_id = ?;`,
      [newCurrencyCode, collectionId]
    );

    if (resultSetHeader.affectedRows === 0) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: updateCollectionCurrencyCodeService.name,
        description: 'Failed to update collection currency_code.',
      });

      return false;
    }

    return true;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: updateCollectionCurrencyCodeService.name,
        description: 'Attempted to send two responses.',
      });
      return false;
    }

    if (!isSqlError(err)) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err,
        req,
        serviceName: updateCollectionCurrencyCodeService.name,
      });

      return false;
    }

    if (err.sqlMessage?.includes('collections_ibfk_3')) {
      res.status(400).json({ message: 'Invalid currency code', reason: 'invalidCurrencyCode' });
      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: updateCollectionCurrencyCodeService.name,
    });

    return false;
  }
}
