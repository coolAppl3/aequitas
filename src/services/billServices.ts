import { Request, Response } from 'express';
import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { generatePlaceHolders, isSqlError } from '../util/sql/sqlUtils';
import { sanitizeBillTags } from '../util/validation/billTagsValidation';
import {
  handleBillTagsReconciliationHelper,
  insertBillTagsHelper,
} from '../helpers/billTagHelpers';
import { MAX_BILLS_COUNT } from '../util/constants/collectionConstants';
import { setCollectionUpdatedOnTimestampHelper } from '../helpers/collectionHelpers';
import { getCollectionDetailsForNewBillHelper } from '../helpers/billHelpers';

export async function createBillService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    createdOnTimestamp: number;
    participantPublicAccountId: string | null;
    collectionId: number;
    title: string;
    amount: number;
    selfOnlyAmount: number;
    participantOnlyAmount: number;
    tags: string[];
  }
): Promise<number | null> {
  const {
    accountId,
    createdOnTimestamp,
    participantPublicAccountId,
    collectionId,
    title,
    amount,
    selfOnlyAmount,
    participantOnlyAmount,
    tags,
  } = data;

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

    const collectionDetails = await getCollectionDetailsForNewBillHelper(executor, req, {
      accountId,
      collectionId,
    });

    if (!collectionDetails) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: createBillService.name,
        description: 'Failed to fetch collection details.',
      });

      return null;
    }

    if (!collectionDetails.collection_exists) {
      res.status(404).json({ message: 'Collection not found.', reason: 'collectionNotFound' });
      return null;
    }

    if (collectionDetails.bills_count >= MAX_BILLS_COUNT) {
      res.status(403).json({ message: 'Bills limit reached.', reason: 'billsLimitReached' });
      return null;
    }

    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `INSERT INTO bills (
        account_id,
        participant_public_account_id,
        collection_id,
        title,
        amount,
        self_only_amount,
        participant_only_amount,
        created_on_timestamp
      ) VALUES (${generatePlaceHolders(8)});`,
      [
        accountId,
        participantPublicAccountId,
        collectionId,
        title,
        amount,
        selfOnlyAmount,
        participantOnlyAmount,
        createdOnTimestamp,
      ]
    );

    const billId: number = resultSetHeader.insertId;
    const sanitizedTags: [number, string][] = sanitizeBillTags(tags, billId);

    const tagsInserted: boolean =
      sanitizedTags.length === 0
        ? true
        : await insertBillTagsHelper(executor, req, { sanitizedTags });

    if (!tagsInserted) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        helperName: insertBillTagsHelper.name,
        serviceName: createBillService.name,
        description: 'Failed to insert bill_tags rows.',
      });

      return null;
    }

    return billId;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: createBillService.name,
        description: 'Attempted to send two responses.',
      });
      return null;
    }

    if (!isSqlError(err)) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err,
        req,
        serviceName: createBillService.name,
      });

      return null;
    }

    if (err.sqlMessage?.includes('bills_ibfk_3`')) {
      res.status(404).json({ message: 'Collection not found.', reason: 'collectionNotFound' });
      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: createBillService.name,
    });

    return null;
  }
}

export async function updateBillService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    updatedOnTimestamp: number;
    collectionId: number;
    billId: number;
    title: string;
    amount: number;
    selfOnlyAmount: number;
    participantOnlyAmount: number;
    tags: string[];
  }
): Promise<boolean> {
  const {
    accountId,
    updatedOnTimestamp,
    collectionId,
    billId,
    title,
    amount,
    selfOnlyAmount,
    participantOnlyAmount,
    tags,
  } = data;

  try {
    const [billRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        1
      FROM
        bills
      WHERE
        bill_id = ? AND
        account_id = ?;`,
      [billId, accountId]
    );

    if (billRows.length === 0) {
      res.status(404).json({ message: 'Bill not found.', reason: 'billNotFound' });
      return false;
    }

    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        bills
      SET
        title = ?,
        amount = ?,
        self_only_amount = ?,
        participant_only_amount = ?
      WHERE
        bill_id = ?;`,
      [title, amount, selfOnlyAmount, participantOnlyAmount, billId]
    );

    if (resultSetHeader.affectedRows === 0) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: updateBillService.name,
        description: 'Failed to update bills row.',
      });

      return false;
    }

    const reconciliationSuccessful: boolean = await handleBillTagsReconciliationHelper(
      executor,
      req,
      { billId, tags }
    );

    if (!reconciliationSuccessful) {
      return false;
    }

    const collectionTimestampUpdated: boolean = await setCollectionUpdatedOnTimestampHelper(
      executor,
      req,
      { collectionId, updatedOnTimestamp }
    );

    if (!collectionTimestampUpdated) {
      return false;
    }

    return true;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: updateBillService.name,
        description: 'Attempted to send two responses.',
      });
      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: updateBillService.name,
    });

    return false;
  }
}

export async function deleteBillService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    collectionId: number;
    billId: number;
  }
): Promise<boolean> {
  const { accountId, collectionId, billId } = data;

  try {
    const [resultSeyHeader] = await executor.execute<ResultSetHeader>(
      `DELETE FROM
        bills
      WHERE
        bill_id = ? AND
        account_id = ?;`,
      [billId, accountId]
    );

    const billDeleted: boolean = resultSeyHeader.affectedRows > 0;

    if (!billDeleted) {
      res.status(404).json({ message: 'Bill not found.', reason: 'billNotFound' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: deleteBillService.name,
        description: 'Failed to delete bill or bill does not exist.',
      });
    }

    await setCollectionUpdatedOnTimestampHelper(executor, req, {
      collectionId,
      updatedOnTimestamp: Date.now(),
    });

    return billDeleted;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: deleteBillService.name,
        description: 'Attempted to send two responses.',
      });
      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: deleteBillService.name,
    });

    return false;
  }
}

export async function deleteAllBillsService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    collectionId: number;
  }
): Promise<number | null> {
  const { accountId, collectionId } = data;

  try {
    const [resultSeyHeader] = await executor.execute<ResultSetHeader>(
      `DELETE FROM
        bills
      WHERE
        collection_id = ? AND
        account_id = ?;`,
      [collectionId, accountId]
    );

    const billsDeletedCount: number = resultSeyHeader.affectedRows;

    await setCollectionUpdatedOnTimestampHelper(executor, req, {
      collectionId,
      updatedOnTimestamp: Date.now(),
    });

    return billsDeletedCount;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: deleteBillService.name,
        description: 'Attempted to send two responses.',
      });
      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: deleteBillService.name,
    });

    return null;
  }
}
