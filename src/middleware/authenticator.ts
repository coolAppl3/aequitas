import { NextFunction, Request, Response } from 'express';
import { getRequestCookie, removeRequestCookie } from '../util/cookieUtils';
import { isValidUuid } from '../util/randomGenerator';
import { dbPool } from '../db/db';
import { RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';

const manualAuthenticationEndpoints: Set<string> = new Set(['/auth/session']);
const nonAuthEndpoints: Set<string> = new Set([
  '/accounts/signUp',
  '/accounts/verification/continue',
  '/accounts/verification/resendEmail',
  '/accounts/verification/confirm',
  '/accounts/signIn',
  '/accounts/recovery/start',
  '/accounts/recovery/resendEmail',
  '/accounts/recovery/confirm',
]);

export async function authenticator(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (manualAuthenticationEndpoints.has(req.path)) {
    next();
    return;
  }

  const authSessionId: string | null = getRequestCookie(req, 'authSessionId');

  if (nonAuthEndpoints.has(req.path)) {
    authSessionId
      ? res
          .status(403)
          .json({ message: 'You must sign out before proceeding.', reason: 'signedIn' })
      : next();
    return;
  }

  if (!authSessionId) {
    res.status(401).json({ message: 'Sign in session expired.', reason: 'authSessionExpired' });
    return;
  }

  if (!isValidUuid(authSessionId)) {
    removeRequestCookie(res, 'authSessionId');
    res.status(401).json({ message: 'Sign in session expired.', reason: 'authSessionExpired' });

    return;
  }

  const currentTimestamp: number = Date.now();

  try {
    type AuthSessionDetails = {
      account_id: number;
      expiry_timestamp: number;
    };

    const [authSessionRows] = await dbPool.execute<RowDataPacket[]>(
      `SELECT
        account_id,
        expiry_timestamp
      FROM
        auth_sessions
      WHERE
        session_id = ?;`,
      [authSessionId]
    );

    const authSessionDetails = authSessionRows[0] as AuthSessionDetails | undefined;

    if (!authSessionDetails) {
      removeRequestCookie(res, 'authSessionId');
      res
        .status(401)
        .json({ message: 'Sign in session expired.', reason: 'authSessionExpired' });

      return;
    }

    if (currentTimestamp >= authSessionDetails.expiry_timestamp) {
      removeRequestCookie(res, 'authSessionId');
      res
        .status(401)
        .json({ message: 'Sign in session expired.', reason: 'authSessionExpired' });

      return;
    }

    req.accountId = authSessionDetails.account_id;
    next();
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
    await logUnexpectedError({
      err,
      req,
      description: `${authenticator.name} failure.`,
    });
  }
}

export async function handleAuthenticatorFailure(req: Request, res: Response): Promise<void> {
  try {
    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err: null,
      req,
      description: 'authenticator passed a request without supplying an accountId value.',
    });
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
    await logUnexpectedError({
      err,
      req,
      description: `${handleAuthenticatorFailure.name} failure.`,
    });
  }
}

declare global {
  namespace Express {
    interface Request {
      accountId?: number;
    }
  }
}
