import express, { Request, Response, Router } from 'express';
import { handleAuthenticatorFailure } from '../middleware/authenticator';
import { logUnexpectedError } from '../logs/errorLogger';
import { dbPool } from '../db/db';
import { undefinedValuesDetected } from '../util/validation/requestValidation';
import { isValidUuid } from '../util/randomGenerator';
import { isValidBillTitle } from '../util/validation/billValidation';
import { MAX_BILL_AMOUNT } from '../util/constants/billConstants';
import {
  createBillService,
  deleteAllBillsService,
  deleteBillService,
  updateBillService,
} from '../services/billServices';
import { PoolConnection } from 'mysql2/promise';

export const billsRouter: Router = express.Router();

billsRouter.post('/', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  type RequestData = {
    participantPublicAccountId: string | null;
    collectionId: number;
    title: string;
    amount: number;
    selfOnlyAmount: number;
    participantOnlyAmount: number;
    tags: string[];
  };

  const requestData: RequestData = req.body;

  const expectedKeys: string[] = [
    'participantPublicAccountId',
    'collectionId',
    'title',
    'amount',
    'selfOnlyAmount',
    'participantOnlyAmount',
    'tags',
  ];
  if (undefinedValuesDetected(requestData, expectedKeys)) {
    res.status(400).json({ message: 'Invalid request data.' });
    return;
  }

  const {
    participantPublicAccountId,
    collectionId,
    title,
    amount,
    selfOnlyAmount,
    participantOnlyAmount,
  } = requestData;

  if (participantPublicAccountId && !isValidUuid(participantPublicAccountId)) {
    res.status(400).json({
      message: 'Invalid participant account ID.',
      reason: 'invalidParticipantPublicAccountId',
    });
    return;
  }

  if (!Number.isInteger(collectionId)) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  if (!isValidBillTitle(title)) {
    res.status(400).json({ message: 'Invalid bill title.', reason: 'invalidTitle' });
    return;
  }

  if (!Number.isInteger(amount) || amount < 0 || amount > MAX_BILL_AMOUNT) {
    res.status(400).json({ message: 'Invalid bill amount.', reason: 'invalidAmount' });
    return;
  }

  if (
    !Number.isInteger(selfOnlyAmount) ||
    selfOnlyAmount < 0 ||
    selfOnlyAmount > MAX_BILL_AMOUNT
  ) {
    res.status(400).json({ message: 'Invalid self-only amount.', reason: 'invalidAmount' });
    return;
  }

  if (
    !Number.isInteger(participantOnlyAmount) ||
    participantOnlyAmount < 0 ||
    participantOnlyAmount > MAX_BILL_AMOUNT
  ) {
    res
      .status(400)
      .json({ message: 'Invalid participant-only amount.', reason: 'invalidAmount' });
    return;
  }

  if (selfOnlyAmount + participantOnlyAmount > MAX_BILL_AMOUNT) {
    res.status(400).json({
      message: 'Self-only and participant-only amount exceed maximum bill amount limit.',
      reason: 'selfAndParticipantOnlyExceedLimit',
    });
  }

  let connection: PoolConnection | null = null;

  try {
    connection = await dbPool.getConnection();
    await connection.beginTransaction();

    const createdOnTimestamp: number = Date.now();
    const itemId: number | null = await createBillService(connection, req, res, {
      accountId,
      createdOnTimestamp,
      ...requestData,
    });

    if (!itemId) {
      await connection.rollback();
      return;
    }

    await connection.commit();
    res.status(201).json({ itemId, createdOnTimestamp });
  } catch (err: unknown) {
    console.log(err);
    await connection?.rollback();

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        description: 'Attempted to send two responses.',
      });
      return;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({ err, req });
  } finally {
    connection?.release();
  }
});

billsRouter.patch('/', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  type RequestData = {
    collectionId: number;
    billId: number;
    title: string;
    amount: number;
    selfOnlyAmount: number;
    participantOnlyAmount: number;
    tags: string[];
  };

  const requestData: RequestData = req.body;

  const expectedKeys: string[] = [
    'collectionId',
    'billId',
    'title',
    'amount',
    'selfOnlyAmount',
    'participantOnlyAmount',
    'tags',
  ];
  if (undefinedValuesDetected(requestData, expectedKeys)) {
    res.status(400).json({ message: 'Invalid request data.' });
    return;
  }

  const { collectionId, billId, title, amount, selfOnlyAmount, participantOnlyAmount } =
    requestData;

  if (!Number.isInteger(collectionId)) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  if (!Number.isInteger(billId)) {
    res.status(400).json({ message: 'Invalid bill ID.', reason: 'invalidBillId' });
    return;
  }

  if (!isValidBillTitle(title)) {
    res.status(400).json({ message: 'Invalid bill title.', reason: 'invalidTitle' });
    return;
  }

  if (!Number.isInteger(amount) || amount < 0 || amount > MAX_BILL_AMOUNT) {
    res.status(400).json({ message: 'Invalid bill amount.', reason: 'invalidAmount' });
    return;
  }

  if (
    !Number.isInteger(selfOnlyAmount) ||
    selfOnlyAmount < 0 ||
    selfOnlyAmount > MAX_BILL_AMOUNT
  ) {
    res.status(400).json({ message: 'Invalid self-only amount.', reason: 'invalidAmount' });
    return;
  }

  if (
    !Number.isInteger(participantOnlyAmount) ||
    participantOnlyAmount < 0 ||
    participantOnlyAmount > MAX_BILL_AMOUNT
  ) {
    res
      .status(400)
      .json({ message: 'Invalid participant-only amount.', reason: 'invalidAmount' });
    return;
  }

  if (selfOnlyAmount + participantOnlyAmount > MAX_BILL_AMOUNT) {
    res.status(400).json({
      message: 'Self-only and participant-only amount exceed maximum bill amount limit.',
      reason: 'selfAndParticipantOnlyExceedLimit',
    });
  }

  let connection: PoolConnection | null = null;

  try {
    connection = await dbPool.getConnection();
    await connection.beginTransaction();

    const updatedOnTimestamp: number = Date.now();

    const billUpdated: boolean = await updateBillService(connection, req, res, {
      accountId,
      updatedOnTimestamp,
      ...requestData,
    });

    if (!billUpdated) {
      await connection.rollback();
      return;
    }

    await connection.commit();
    res.json({ updatedOnTimestamp });
  } catch (err: unknown) {
    console.log(err);
    await connection?.rollback();

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        description: 'Attempted to send two responses.',
      });
      return;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({ err, req });
  } finally {
    connection?.release();
  }
});

billsRouter.delete('/', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  const collectionId: number = +(req.query.collectionId || 0);
  const billId: number = +(req.query.billId || 0);

  if (!Number.isInteger(collectionId) || collectionId === 0) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  if (!Number.isInteger(billId) || billId === 0) {
    res.status(400).json({ message: 'Invalid bill ID.', reason: 'invalidBillId' });
    return;
  }

  try {
    const billDeleted: boolean = await deleteBillService(dbPool, req, res, {
      accountId,
      collectionId,
      billId,
    });

    if (!billDeleted) {
      return;
    }

    res.json({});
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        description: 'Attempted to send two responses.',
      });
      return;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({ err, req });
  }
});

billsRouter.delete('/all/:collectionId', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  const collectionId: number = +(req.params.collectionId || 0);

  if (!Number.isInteger(collectionId) || collectionId === 0) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  try {
    const billsDeletedCount: number | null = await deleteAllBillsService(dbPool, req, res, {
      accountId,
      collectionId,
    });

    if (billsDeletedCount === null) {
      return;
    }

    if (billsDeletedCount === 0) {
      res
        .status(404)
        .json({ message: 'No bills found in this collection.', reason: 'billsNotFound' });

      return;
    }

    res.json({ billsDeletedCount });
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        description: 'Attempted to send two responses.',
      });
      return;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({ err, req });
  }
});
