import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import bcrypt from 'bcrypt';
import { logUnexpectedError } from '../logs/errorLogger';
import { generatePlaceHolders, isSqlError } from '../util/sql/sqlUtils';
import { Request, Response } from 'express';
import {
  ACCOUNT_EMAILS_SENT_LIMIT,
  ACCOUNT_FAILED_ATTEMPTS_LIMIT,
  ACCOUNT_FAILED_SIGN_IN_LIMIT,
  ACCOUNT_VERIFICATION_WINDOW,
} from '../util/constants/accountConstants';
import {
  createAccountRecoveryRequestHelper,
  deleteAccountHelper,
  deleteAccountRecoveryRequestHelper,
  findAccountRecoveryDetailsViaEmailHelper,
  findAccountRecoveryDetailsViaPublicAccountIdHelper,
  handleIncorrectPasswordHelper,
  incrementAccountRequestEmailsSentHelper,
  incrementFailedAccountRequestAttemptsHelper,
  incrementFailedSignInAttemptsHelper,
  suspendAccountRecoveryRequestHelper,
} from '../helpers/accountHelpers';
import { createAuthSessionHelper } from '../helpers/authHelpers';
import { dbPool } from '../db/db';
import { sendAccountRecoveryEmailService } from './emailServices';
import { hourMilliseconds } from '../util/constants/globalConstants';

export async function checkEmailOrUsernameTakenService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    email: string;
    username: string;
  }
): Promise<boolean> {
  const { email, username } = data;

  try {
    type TakenStatus = {
      email_taken: boolean;
      email_temporarily_taken: boolean;
      username_taken: boolean;
    };

    const [takenStatusRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        EXISTS (SELECT 1 FROM accounts WHERE email = :email FOR UPDATE) AS email_taken,
        EXISTS (SELECT 1 FROM email_update WHERE new_email = :email FOR UPDATE) AS email_temporarily_taken,
        EXISTS (SELECT 1 FROM accounts WHERE username = :username FOR UPDATE) AS username_taken
      `,
      { email, username }
    );

    const takenStatus = takenStatusRows[0] as TakenStatus | undefined;

    if (!takenStatus) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err: null,
        req,
        serviceName: checkEmailOrUsernameTakenService.name,
        description: 'Failed to fetch taken status.',
      });

      return true;
    }

    if (takenStatus.email_taken || takenStatus.email_temporarily_taken) {
      res.status(409).json({ message: 'Email is taken.', reason: 'emailTaken' });
      return true;
    }

    if (takenStatus.username_taken) {
      res.status(409).json({ message: 'Username is taken.', reason: 'usernameTaken' });
      return true;
    }

    return false;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: checkEmailOrUsernameTakenService.name,
        description: 'Attempted to send two responses.',
      });
      return true;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: checkEmailOrUsernameTakenService.name,
    });

    return true;
  }
}

export async function createAccountService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    publicAccountId: string;
    dateOfBirthTimestamp: number;
    email: string;
    hashedPassword: string;
    username: string;
    displayName: string;
    createdOnTimestamp: number;
  }
): Promise<number | null> {
  const {
    publicAccountId,
    dateOfBirthTimestamp,
    email,
    hashedPassword,
    username,
    displayName,
    createdOnTimestamp,
  } = data;

  try {
    const [resultSetHeader] = await executor.execute<ResultSetHeader>(
      `INSERT INTO accounts (
        public_account_id,
        date_of_birth_timestamp,
        email,
        hashed_password,
        username,
        display_name,
        created_on_timestamp,
        is_verified,
        failed_sign_in_attempts
      ) VALUES (${generatePlaceHolders(9)});`,
      [
        publicAccountId,
        dateOfBirthTimestamp,
        email,
        hashedPassword,
        username,
        displayName,
        createdOnTimestamp,
        false,
        0,
      ]
    );

    const accountId: number = resultSetHeader.insertId;
    return accountId;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: createAccountService.name,
        description: 'Attempted to send two responses.',
      });
      return null;
    }

    if (!isSqlError(err)) {
      res.status(500).json({ message: 'Internal server error.' });
      await logUnexpectedError({
        err,
        req,
        serviceName: createAccountService.name,
      });

      return null;
    }

    if (err.errno === 1062 && err.sqlMessage?.endsWith(`for key 'email'`)) {
      res.status(409).json({ message: 'Email is taken.', reason: 'emailTaken' });
      return null;
    }

    if (err.errno === 1062 && err.sqlMessage?.endsWith(`for key 'username'`)) {
      res.status(409).json({ message: 'Username is taken.', reason: 'usernameTaken' });
      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: createAccountService.name,
    });

    return null;
  }
}

export async function createAccountVerificationRequestService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    accountId: number;
    currentTimestamp: number;
    verificationCode: string;
  }
): Promise<boolean> {
  const { accountId, currentTimestamp, verificationCode } = data;
  const verificationExpiryTimestamp: number = currentTimestamp + ACCOUNT_VERIFICATION_WINDOW;

  try {
    await executor.execute(
      `INSERT INTO account_verification (
        account_id,
        verification_code,
        emails_sent,
        failed_attempts,
        expiry_timestamp
      ) VALUES (${generatePlaceHolders(5)});`,
      [accountId, verificationCode, 1, 0, verificationExpiryTimestamp]
    );

    return true;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: createAccountVerificationRequestService.name,
        description: 'Attempted to send two responses.',
      });
      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: createAccountVerificationRequestService.name,
    });

    return false;
  }
}

export async function continueAccountVerificationRequestService(
  executor: Pool,
  req: Request,
  res: Response,
  data: {
    email: string;
  }
): Promise<string | null> {
  const { email } = data;

  try {
    type AccountDetails = {
      public_account_id: string;
      is_verified: boolean;
      verification_request_exists: boolean;
    };

    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        accounts.public_account_id,
        accounts.is_verified,

        EXISTS (
          SELECT 1 FROM account_verification WHERE account_id = accounts.account_id
        ) AS verification_request_exists
      FROM
        accounts
      WHERE
        email = ?;`,
      [email]
    );

    const accountDetails = accountRows[0] as AccountDetails | undefined;

    if (
      !accountDetails ||
      accountDetails.is_verified ||
      !accountDetails.verification_request_exists
    ) {
      res
        .status(404)
        .json({ message: 'Verification request not found.', reason: 'requestNotFound' });
      return null;
    }

    return accountDetails.public_account_id;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: continueAccountVerificationRequestService.name,
        description: 'Attempted to send two responses.',
      });
      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: continueAccountVerificationRequestService.name,
    });

    return null;
  }
}

export type FindAccountVerificationRequestServiceReturnData = {
  accountId: number;
  email: string;
  displayName: string;
  verificationRequestId: number;
  verificationCode: string;
  verificationEmailsSent: number;
  failedVerificationAttempts: number;
};

export async function findAccountVerificationRequestService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: { publicAccountId: string }
): Promise<FindAccountVerificationRequestServiceReturnData | null> {
  const { publicAccountId } = data;

  try {
    type AccountDetails = {
      account_id: number;
      public_account_id: string;
      email: string;
      display_name: string;
      is_verified: boolean;
    } & (
      | {
          verification_request_id: number;
          verification_code: string;
          emails_sent: number;
          failed_attempts: number;
        }
      | {
          verification_request_id: null;
          verification_code: null;
          emails_sent: null;
          failed_attempts: null;
        }
    );

    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        accounts.account_id,
        accounts.public_account_id,
        accounts.email,
        accounts.display_name,
        accounts.is_verified,

        account_verification.request_id AS verification_request_id,
        account_verification.verification_code,
        account_verification.emails_sent,
        account_verification.failed_attempts
      FROM
        accounts
      LEFT JOIN
        account_verification USING(account_id)
      WHERE
        accounts.public_account_id = ?
      FOR UPDATE;`,
      [publicAccountId]
    );

    const accountDetails = accountRows[0] as AccountDetails | undefined;

    if (!accountDetails || accountDetails.is_verified) {
      res
        .status(404)
        .json({ message: 'Verification request not found.', reason: 'requestNotFound' });
      return null;
    }

    if (
      !accountDetails.verification_request_id ||
      accountDetails.failed_attempts >= ACCOUNT_FAILED_ATTEMPTS_LIMIT
    ) {
      await deleteAccountHelper(executor, req, { accountId: accountDetails.account_id });
      res
        .status(404)
        .json({ message: 'Verification request not found.', reason: 'requestNotFound' });

      return null;
    }

    const verificationRequestData: FindAccountVerificationRequestServiceReturnData = {
      accountId: accountDetails.account_id,
      email: accountDetails.email,
      displayName: accountDetails.display_name,
      verificationRequestId: accountDetails.verification_request_id,
      verificationCode: accountDetails.verification_code,
      verificationEmailsSent: accountDetails.emails_sent,
      failedVerificationAttempts: accountDetails.failed_attempts,
    };

    return verificationRequestData;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: findAccountVerificationRequestService.name,
        description: 'Attempted to send two responses.',
      });

      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: findAccountVerificationRequestService.name,
    });

    return null;
  }
}

export async function signInService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: {
    email: string;
    password: string;
    keepSignedIn: boolean;
  }
): Promise<boolean> {
  const { email, password, keepSignedIn } = data;

  try {
    type AccountDetails = {
      account_id: number;
      hashed_password: string;
      is_verified: boolean;
      failed_sign_in_attempts: number;
    };

    const [accountRows] = await executor.execute<RowDataPacket[]>(
      `SELECT
        account_id,
        hashed_password,
        is_verified,
        failed_sign_in_attempts
      FROM
        accounts
      WHERE
        email = ?
      FOR UPDATE;`,
      [email]
    );

    const accountDetails = accountRows[0] as AccountDetails | undefined;

    if (!accountDetails || !accountDetails.is_verified) {
      res
        .status(404)
        .json({ message: 'Account not found or is unverified.', reason: 'accountNotFound' });

      return false;
    }

    if (accountDetails.failed_sign_in_attempts >= ACCOUNT_FAILED_SIGN_IN_LIMIT) {
      res.status(403).json({ message: 'Account is locked.', reason: 'accountLocked' });
      return false;
    }

    const passwordIsCorrect: boolean = await bcrypt.compare(
      password,
      accountDetails.hashed_password
    );
    if (!passwordIsCorrect) {
      // intentionally not awaited to run after the db-lock on the rows is rolled back.
      handleIncorrectPasswordHelper(dbPool, req, res, {
        accountId: accountDetails.account_id,
        failedSignInAttempts: accountDetails.failed_sign_in_attempts,
      });

      return false;
    }

    const authSessionCreated: boolean = await createAuthSessionHelper(executor, req, res, {
      accountId: accountDetails.account_id,
      keepSignedIn,
    });

    if (!authSessionCreated) {
      res.status(500).json({ message: 'Internal server error.' });
    }

    return authSessionCreated;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: signInService.name,
        description: 'Attempted to send two responses.',
      });

      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: signInService.name,
    });

    return false;
  }
}

export async function startAccountRecoveryService(
  executor: Pool,
  req: Request,
  res: Response,
  data: { email: string }
): Promise<string | null> {
  const { email } = data;

  try {
    const accountDetails = await findAccountRecoveryDetailsViaEmailHelper(executor, req, {
      email,
    });

    if (!accountDetails || !accountDetails.is_verified) {
      res
        .status(404)
        .json({ message: 'Account not found or is unverified.', reason: 'accountNotFound' });

      return null;
    }

    if (!accountDetails.request_id) {
      const requestCreated: boolean = await createAccountRecoveryRequestHelper(executor, req, {
        accountId: accountDetails.account_id,
        publicAccountId: accountDetails.public_account_id,
        email,
        displayName: accountDetails.display_name,
      });

      if (!requestCreated) {
        res.status(500).json({ message: 'Internal server error.' });
        return null;
      }

      return accountDetails.public_account_id;
    }

    if (accountDetails.failed_attempts >= ACCOUNT_FAILED_ATTEMPTS_LIMIT) {
      res.status(403).json({
        message: 'Recovery request suspended.',
        reason: 'requestSuspended',
        resData: {
          expiryTimestamp: accountDetails.expiry_timestamp,
        },
      });

      return null;
    }

    res.status(403).json({
      message: 'Ongoing request detected.',
      reason: 'ongoingRequest',
      resData: {
        publicAccountId: accountDetails.public_account_id,
      },
    });
    return null;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: startAccountRecoveryService.name,
        description: 'Attempted to send two responses.',
      });

      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: startAccountRecoveryService.name,
    });

    return null;
  }
}

export async function resendAccountRecoveryEmailService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: { publicAccountId: string }
): Promise<boolean> {
  const { publicAccountId } = data;

  try {
    const accountDetails = await findAccountRecoveryDetailsViaPublicAccountIdHelper(
      executor,
      req,
      { publicAccountId }
    );

    if (!accountDetails || !accountDetails.is_verified || !accountDetails.request_id) {
      res
        .status(404)
        .json({ message: 'Recovery request not found.', reason: 'requestNotFound' });

      return false;
    }

    if (accountDetails.failed_attempts >= ACCOUNT_FAILED_ATTEMPTS_LIMIT) {
      res.status(403).json({
        message: 'Recovery request suspended.',
        reason: 'requestSuspended',
        resData: {
          expiryTimestamp: accountDetails.expiry_timestamp,
        },
      });

      return false;
    }

    if (accountDetails.emails_sent >= ACCOUNT_EMAILS_SENT_LIMIT) {
      res.status(403).json({
        message: `Sent recovery emails limit reached.`,
        reason: 'emailsSentLimitReached',
      });
      return false;
    }

    const incremented: boolean = await incrementAccountRequestEmailsSentHelper(executor, req, {
      tableName: 'account_recovery',
      requestId: accountDetails.request_id,
    });

    if (!incremented) {
      res.status(500).json({ message: 'Internal server error.' });
      return false;
    }

    const { emailSent, quotaReached } = await sendAccountRecoveryEmailService({
      to: accountDetails.email,
      displayName: accountDetails.display_name,
      publicAccountId,
      recoveryCode: accountDetails.recovery_code,
    });

    if (emailSent) {
      return true;
    }

    if (quotaReached) {
      res
        .status(503)
        .json({ message: `Temporarily can't send emails.`, reason: 'tempFailure' });
      return false;
    }

    res.status(503).json({ message: 'Failed to resend email.', reason: 'resendFailed' });
    return false;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: resendAccountRecoveryEmailService.name,
        description: 'Attempted to send two responses.',
      });

      return false;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: resendAccountRecoveryEmailService.name,
    });

    return false;
  }
}

export async function confirmAccountRecoveryCodeService(
  executor: PoolConnection,
  req: Request,
  res: Response,
  data: { publicAccountId: string; recoveryCode: string }
): Promise<number | null> {
  const { publicAccountId, recoveryCode } = data;

  try {
    const accountDetails = await findAccountRecoveryDetailsViaPublicAccountIdHelper(
      executor,
      req,
      { publicAccountId }
    );

    if (!accountDetails || !accountDetails.is_verified || !accountDetails.request_id) {
      res
        .status(404)
        .json({ message: 'Recovery request not found.', reason: 'requestNotFound' });

      return null;
    }

    if (accountDetails.failed_attempts >= ACCOUNT_FAILED_ATTEMPTS_LIMIT) {
      res.status(403).json({
        message: 'Recovery request suspended.',
        reason: 'requestSuspended',
        resData: {
          expiryTimestamp: accountDetails.expiry_timestamp,
        },
      });

      return null;
    }

    if (accountDetails.recovery_code === recoveryCode) {
      const requestDeleted: boolean = await deleteAccountRecoveryRequestHelper(executor, req, {
        requestId: accountDetails.request_id,
      });

      if (!requestDeleted) {
        res.status(500).json({ message: 'Internal server error.' });
        return null;
      }

      return accountDetails.account_id;
    }

    // intentionally not awaited to run after the db-lock on the rows is rolled back.
    incrementFailedAccountRequestAttemptsHelper(dbPool, req, {
      tableName: 'account_recovery',
      requestId: accountDetails.request_id,
    });

    const isFinalFailedAttempt: boolean =
      accountDetails.failed_attempts + 1 >= ACCOUNT_FAILED_ATTEMPTS_LIMIT;

    res.status(401).json({
      message: `Incorrect recovery code.`,
      reason: isFinalFailedAttempt
        ? 'incorrectRecoveryCode_suspended'
        : 'incorrectRecoveryCode',
      resData: isFinalFailedAttempt
        ? { expiryTimestamp: accountDetails.expiry_timestamp + hourMilliseconds }
        : undefined,
    });

    // intentionally not awaited to run after the db-lock on the rows is rolled back.
    suspendAccountRecoveryRequestHelper(dbPool, req, {
      requestId: accountDetails.request_id,
      expiryTimestamp: accountDetails.expiry_timestamp,
    });

    return null;
  } catch (err: unknown) {
    console.log(err);

    if (res.headersSent) {
      await logUnexpectedError({
        err,
        req,
        serviceName: confirmAccountRecoveryCodeService.name,
        description: 'Attempted to send two responses.',
      });

      return null;
    }

    res.status(500).json({ message: 'Internal server error.' });
    await logUnexpectedError({
      err,
      req,
      serviceName: confirmAccountRecoveryCodeService.name,
    });

    return null;
  }
}
