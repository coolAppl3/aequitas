import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { Request, Response } from 'express';
import {
  ACCOUNT_EMAILS_SENT_LIMIT,
  ACCOUNT_FAILED_ATTEMPTS_LIMIT,
  ACCOUNT_FAILED_SIGN_IN_LIMIT,
  ACCOUNT_RECOVERY_WINDOW,
} from '../util/constants/accountConstants';
import { purgeAuthSessionsHelper } from './authHelpers';
import { removeRequestCookie } from '../util/cookieUtils';
import { generatePlaceHolders } from '../util/sql/sqlUtils';
import { generateHexCode } from '../util/randomGenerator';
import { sendAccountRecoveryEmailService } from '../services/emailServices';
import { hourMilliseconds } from '../util/constants/globalConstants';

type AccountRequestTables =
  | 'account_verification'
  | 'account_recovery'
  | 'account_deletion'
  | 'email_update';

export async function incrementAccountRequestEmailsSentHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    tableName: AccountRequestTables;
    requestId: number;
  }
): Promise<boolean> {
  const { tableName, requestId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        ${tableName}
      SET
        emails_sent = LEAST(?, emails_sent + 1)
      WHERE
        request_id = ?;`,
      [ACCOUNT_EMAILS_SENT_LIMIT, requestId]
    );

    const incremented: boolean = resultSetHeader.affectedRows > 0;

    if (!incremented) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: incrementAccountRequestEmailsSentHelper.name,
        description: `Failed to increment emails_sent for ${tableName}.`,
      });
    }

    return incremented;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: incrementAccountRequestEmailsSentHelper.name,
      description: `Failed to increment emails_sent for ${tableName}.`,
    });

    return false;
  }
}

export async function incrementFailedAccountRequestAttemptsHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    tableName: AccountRequestTables;
    requestId: number;
  }
): Promise<boolean> {
  const { tableName, requestId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        ${tableName}
      SET
        failed_attempts = LEAST(?, failed_attempts + 1)
      WHERE
        request_id = ?;`,
      [ACCOUNT_FAILED_ATTEMPTS_LIMIT, requestId]
    );

    const incremented: boolean = resultSetHeader.affectedRows > 0;

    if (!incremented) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: incrementFailedAccountRequestAttemptsHelper.name,
        description: `Failed to increment failed_attempts for ${tableName}.`,
      });
    }

    return incremented;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: incrementFailedAccountRequestAttemptsHelper.name,
      description: `Failed to increment failed_attempts for ${tableName}.`,
    });

    return false;
  }
}

export async function verifyAccountHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    accountId: number;
  }
): Promise<boolean> {
  const { accountId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
          accounts
        SET
          is_verified = ?
        WHERE
          account_id = ?;`,
      [true, accountId]
    );

    const accountVerified: boolean = resultSetHeader.affectedRows > 0;

    if (!accountVerified) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: verifyAccountHelper.name,
        description: 'Failed to verify account..',
      });
    }

    return accountVerified;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: verifyAccountHelper.name,
      description: 'Failed to verify account..',
    });

    return false;
  }
}

export async function deleteAccountHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    accountId: number;
  }
): Promise<boolean> {
  const { accountId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `DELETE FROM
        accounts
      WHERE
        account_id = ?;`,
      [accountId]
    );

    const accountDeleted: boolean = resultSetHeader.affectedRows > 0;

    if (!accountDeleted) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: deleteAccountHelper.name,
        description: 'Failed to delete account.',
      });
    }

    return accountDeleted;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: deleteAccountHelper.name,
      description: 'Failed to delete account.',
    });

    return false;
  }
}

export async function handleIncorrectPasswordHelper(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    failedSignInAttempts: number;
  }
): Promise<void> {
  const { accountId, failedSignInAttempts } = data;

  try {
    const incremented: boolean = await incrementFailedSignInAttemptsHelper(executor, req, {
      accountId,
    });
    const hasBeenLocked: boolean =
      failedSignInAttempts + 1 >= ACCOUNT_FAILED_SIGN_IN_LIMIT && incremented;

    if (hasBeenLocked) {
      removeRequestCookie(res, 'authSessionId');
      await purgeAuthSessionsHelper(executor, req, { accountId });
    }

    res.status(401).json({
      message: `Incorrect password.${hasBeenLocked ? ' Account locked.' : ''}`,
      reason: hasBeenLocked ? 'incorrectPassword_locked' : 'incorrectPassword',
    });
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        helperName: handleIncorrectPasswordHelper.name,
        description: 'Attempted to send two responses.',
      });

      return;
    }

    res.status(500).json({ message: 'Internal server error.' });

    await logUnexpectedError({
      err,
      req,
      helperName: handleIncorrectPasswordHelper.name,
    });
  }
}

export async function incrementFailedSignInAttemptsHelper(
  executor: Pool,
  req: Request,
  data: {
    accountId: number;
  }
): Promise<boolean> {
  const { accountId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        accounts
      SET
        failed_sign_in_attempts = LEAST(?, failed_sign_in_attempts + 1)
      WHERE
        account_id = ?;`,
      [ACCOUNT_FAILED_SIGN_IN_LIMIT, accountId]
    );

    const incremented: boolean = resultSetHeader.affectedRows > 0;

    if (!incremented) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: incrementFailedSignInAttemptsHelper.name,
        description: 'Failed to increment failed_sign_in_attempts.',
      });
    }

    return incremented;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: incrementFailedSignInAttemptsHelper.name,
    });

    return false;
  }
}

type RecoveryRequestDetails =
  | {
      request_id: number;
      recovery_code: string;
      emails_sent: number;
      failed_attempts: number;
      expiry_timestamp: number;
    }
  | {
      request_id: null;
      recovery_code: null;
      emails_sent: null;
      failed_attempts: null;
      expiry_timestamp: null;
    };

type FindAccountRecoveryDetailsViaEmailHelperData = {
  account_id: number;
  public_account_id: string;
  display_name: string;
  is_verified: boolean;
} & RecoveryRequestDetails;

export async function findAccountRecoveryDetailsViaEmailHelper(
  executor: Pool,
  req: Request,
  data: {
    email: string;
  }
): Promise<FindAccountRecoveryDetailsViaEmailHelperData | null> {
  const { email } = data;

  try {
    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        accounts.account_id,
        accounts.public_account_id,
        accounts.display_name,
        accounts.is_verified,
        account_recovery.request_id,
        account_recovery.recovery_code,
        account_recovery.emails_sent,
        account_recovery.failed_attempts,
        account_recovery.expiry_timestamp
      FROM
        accounts
      LEFT JOIN
        account_recovery USING(account_id)
      WHERE
        accounts.email = ?;`,
      [email]
    );

    const accountDetails = (accountRows[0] ||
      null) as FindAccountRecoveryDetailsViaEmailHelperData | null;

    return accountDetails;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: findAccountRecoveryDetailsViaEmailHelper.name,
    });

    return null;
  }
}

type FindAccountRecoveryDetailsViaPublicAccountIdHelperType = {
  account_id: number;
  email: string;
  display_name: string;
  is_verified: boolean;
} & RecoveryRequestDetails;

export async function findAccountRecoveryDetailsViaPublicAccountIdHelper(
  executor: PoolConnection,
  req: Request,
  data: {
    publicAccountId: string;
  }
): Promise<FindAccountRecoveryDetailsViaPublicAccountIdHelperType | null> {
  const { publicAccountId } = data;

  try {
    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        accounts.account_id,
        accounts.email,
        accounts.display_name,
        accounts.is_verified,
        account_recovery.request_id,
        account_recovery.recovery_code,
        account_recovery.emails_sent,
        account_recovery.failed_attempts,
        account_recovery.expiry_timestamp
      FROM
        accounts
      LEFT JOIN
        account_recovery USING(account_id)
      WHERE
        accounts.public_account_id = ?
      FOR UPDATE;`,
      [publicAccountId]
    );

    const accountDetails = (accountRows[0] ||
      null) as FindAccountRecoveryDetailsViaPublicAccountIdHelperType | null;

    return accountDetails;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: findAccountRecoveryDetailsViaEmailHelper.name,
    });

    return null;
  }
}

export async function createAccountRecoveryRequestHelper(
  executor: Pool,
  req: Request,
  data: {
    accountId: number;
    publicAccountId: string;
    email: string;
    displayName: string;
  }
): Promise<boolean> {
  const { accountId, publicAccountId, email, displayName } = data;

  const recoveryCode: string = generateHexCode();
  const expiryTimestamp: number = Date.now() + ACCOUNT_RECOVERY_WINDOW;

  try {
    await executor.execute<ResultSetHeader>(
      `INSERT INTO account_recovery (
        account_id,
        recovery_code,
        emails_sent,
        failed_attempts,
        expiry_timestamp
      ) VALUES (${generatePlaceHolders(5)});`,
      [accountId, recoveryCode, 1, 0, expiryTimestamp]
    );

    await sendAccountRecoveryEmailService({
      to: email,
      publicAccountId,
      displayName,
      recoveryCode,
    });

    return true;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: createAccountRecoveryRequestHelper.name,
    });

    return false;
  }
}

export async function deleteAccountRecoveryRequestHelper(
  executor: PoolConnection,
  req: Request,
  data: {
    requestId: number;
  }
): Promise<boolean> {
  const { requestId } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `DELETE FROM
        account_recovery
      WHERE
        request_id = ?;`,
      [requestId]
    );

    const requestDeleted: boolean = resultSetHeader.affectedRows > 0;

    if (!requestDeleted) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: deleteAccountRecoveryRequestHelper.name,
        description: 'Failed to delete account_recovery row.',
      });
    }

    return requestDeleted;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: deleteAccountRecoveryRequestHelper.name,
    });

    return false;
  }
}

export async function suspendAccountRecoveryRequestHelper(
  executor: Pool,
  req: Request,
  data: {
    requestId: number;
    expiryTimestamp: number;
  }
): Promise<boolean> {
  const { requestId, expiryTimestamp } = data;
  const newExpiryTimestamp: number = expiryTimestamp + hourMilliseconds;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `UPDATE
        account_recovery
      SET
        expiry_timestamp = ?
      WHERE
        request_id = ?;`,
      [requestId, newExpiryTimestamp]
    );

    const requestSuspended: boolean = resultSetHeader.affectedRows > 0;

    if (!requestSuspended) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: deleteAccountRecoveryRequestHelper.name,
        description: 'Failed to delete account_recovery row.',
      });
    }

    return requestSuspended;
  } catch (err: unknown) {
    console.log(err);

    await logUnexpectedError({
      err,
      req,
      helperName: deleteAccountRecoveryRequestHelper.name,
    });

    return false;
  }
}
