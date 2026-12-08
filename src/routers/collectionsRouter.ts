import express, { Request, Response, Router } from 'express';
import { handleAuthenticatorFailure } from '../middleware/authenticator';
import { undefinedValuesDetected } from '../util/validation/requestValidation';
import {
  isValidCollectionTitle,
  isValidCurrencyCode,
  isValidParticipantDetails,
} from '../util/validation/collectionsValidation';
import { logUnexpectedError } from '../logs/errorLogger';
import { verifyParticipantUuidHelper } from '../helpers/collectionHelpers';
import { dbPool } from '../db/db';
import {
  createCollectionService,
  updateCollectionCurrencyCodeService,
  updateCollectionTitleService,
} from '../services/collectionServices';
import { PoolConnection } from 'mysql2/promise';

export const collectionsRouter: Router = express.Router();

collectionsRouter.post('/', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  type RequestData = {
    participantPublicAccountId: string | null;
    unregisteredParticipantName: string | null;
    title: string;
    currencyCode: string;
  };

  const requestData: RequestData = req.body;

  const expectedKeys: string[] = [
    'participantPublicAccountId',
    'unregisteredParticipantName',
    'title',
    'currencyCode',
  ];
  if (undefinedValuesDetected(requestData, expectedKeys)) {
    res.status(400).json({ message: 'Invalid request data.' });
    return;
  }

  const { participantPublicAccountId, unregisteredParticipantName, title, currencyCode } =
    requestData;

  if (!isValidParticipantDetails(participantPublicAccountId, unregisteredParticipantName)) {
    res
      .status(400)
      .json({ message: 'Invalid participant details.', reason: 'invalidParticipantDetails.' });
    return;
  }

  if (!isValidCollectionTitle(title)) {
    res.status(400).json({ message: 'Invalid collection title.', reason: 'invalidTitle' });
    return;
  }

  if (!isValidCurrencyCode(currencyCode)) {
    res.status(400).json({ message: 'Invalid currency code', reason: 'invalidCurrencyCode' });
    return;
  }

  let connection: PoolConnection | null = null;

  try {
    connection = await dbPool.getConnection();
    await connection.beginTransaction();

    if (
      participantPublicAccountId &&
      !(await verifyParticipantUuidHelper(connection, req, { participantPublicAccountId }))
    ) {
      res.status(404).json({
        message: 'Participant account not found.',
        reason: 'participantAccountNotfound',
      });
      await connection.rollback();

      return;
    }

    const collectionPublicId: string | null = await createCollectionService(
      connection,
      req,
      res,
      { accountId, ...req.body }
    );

    if (!collectionPublicId) {
      await connection.rollback();
      return;
    }

    await connection.commit();
    res.status(201).json({ collectionPublicId });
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

collectionsRouter.patch('/title', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  type RequestData = {
    collectionId: number;
    newTitle: string;
  };

  const requestData: RequestData = req.body;

  const expectedKeys: string[] = ['collectionId', 'newTitle'];
  if (undefinedValuesDetected(requestData, expectedKeys)) {
    res.status(400).json({ message: 'Invalid request data.' });
    return;
  }

  const { collectionId, newTitle } = requestData;

  if (!Number.isInteger(collectionId)) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  if (!isValidCollectionTitle(newTitle)) {
    res.status(400).json({ message: 'Invalid collection title.', reason: 'invalidTitle' });
    return;
  }

  try {
    const titleUpdated: boolean = await updateCollectionTitleService(dbPool, req, res, {
      accountId,
      collectionId,
      newTitle,
    });

    if (!titleUpdated) {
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

collectionsRouter.patch('/currency', async (req: Request, res: Response) => {
  const accountId: number | undefined = req.accountId;

  if (!accountId) {
    await handleAuthenticatorFailure(req, res);
    return;
  }

  type RequestData = {
    collectionId: number;
    newCurrencyCode: string;
  };

  const requestData: RequestData = req.body;

  const expectedKeys: string[] = ['collectionId', 'newCurrencyCode'];
  if (undefinedValuesDetected(requestData, expectedKeys)) {
    res.status(400).json({ message: 'Invalid request data.' });
    return;
  }

  const { collectionId, newCurrencyCode } = requestData;

  if (!Number.isInteger(collectionId)) {
    res.status(400).json({ message: 'Invalid collection ID.', reason: 'invalidCollectionId' });
    return;
  }

  if (!isValidCurrencyCode(newCurrencyCode)) {
    res.status(400).json({ message: 'Invalid currency code.', reason: 'invalidCurrencyCode' });
    return;
  }

  try {
    const currencyCodeUpdated: boolean = await updateCollectionCurrencyCodeService(
      dbPool,
      req,
      res,
      {
        accountId,
        collectionId,
        newCurrencyCode,
      }
    );

    if (!currencyCodeUpdated) {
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
