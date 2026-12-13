import { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { Request, Response } from 'express';
import { removeRequestCookie, setResponseCookie } from '../util/cookieUtils';
import { destroyAuthSessionHelper, extendAuthSessionHelper } from '../helpers/authHelpers';
import { dayMilliseconds } from '../util/constants/globalConstants';
import { AUTH_EXTENSIONS_LIMIT } from '../util/constants/authConstants';

export async function validateAuthSessionService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    authSessionId: string;
  }
): Promise<void> {
  const { authSessionId } = data;

  try {
    type AuthSessionDetails = {
      account_id: number;
      expiry_timestamp: number;
      keep_signed_in: boolean;
      extensions_count: number;
    };

    const [authRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        account_id,
        expiry_timestamp,
        keep_signed_in,
        extensions_count
      FROM
        auth_sessions
      WHERE
        session_id = ?;`,
      [authSessionId]
    );

    const authSessionDetails = authRows[0] as AuthSessionDetails | undefined;

    if (!authSessionDetails) {
      removeRequestCookie(res, 'authSessionId');
      res.json({ isValidAuthSession: false });
      return;
    }

    const currentTimestamp: number = Date.now();

    if (authSessionDetails.expiry_timestamp <= currentTimestamp) {
      removeRequestCookie(res, 'authSessionId');
      await destroyAuthSessionHelper(executor, req, { authSessionId });

      res.json({ isValidAuthSession: false });
      return;
    }

    const timeTillExpiry: number = authSessionDetails.expiry_timestamp - currentTimestamp;
    const eligibleForExtension: boolean =
      timeTillExpiry < dayMilliseconds &&
      authSessionDetails.keep_signed_in &&
      authSessionDetails.extensions_count < AUTH_EXTENSIONS_LIMIT;

    if (!eligibleForExtension) {
      res.json({ isValidAuthSession: true });
      return;
    }

    const newAuthSessionId: string | null = await extendAuthSessionHelper(executor, req, {
      authSessionId,
      expiryTimestamp: authSessionDetails.expiry_timestamp,
    });

    if (!newAuthSessionId) {
      res.status(500).json({ message: 'Internal server error.' });
      return;
    }

    setResponseCookie(res, 'authSessionId', newAuthSessionId, dayMilliseconds, true);
    res.json({ isValidAuthSession: true });
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      serviceName: validateAuthSessionService.name,
    });

    res.json({ isValidAuthSession: false });
  }
}

export async function signOutService(
  executor: Pool,
  req: Request,
  data: {
    authSessionId: string;
  }
): Promise<void> {
  const { authSessionId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `DELETE FROM
        auth_sessions
      WHERE
        session_id = ?;`,
      [authSessionId]
    );

    const authSessionDeleted: boolean = resultSetHeader.affectedRows > 0;
    if (!authSessionDeleted) {
      await logUnexpectedError({
        err: null,
        req,
        serviceName: signOutService.name,
        description: 'Failed to delete auth session.',
      });
    }
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err: null,
      req,
      serviceName: signOutService.name,
    });
  }
}
