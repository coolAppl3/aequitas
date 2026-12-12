import express, { Request, Response, Router } from 'express';
import { getRequestCookie, removeRequestCookie } from '../util/cookieUtils';
import { isValidUuid } from '../util/randomGenerator';
import { dbPool } from '../db/db';
import { signOutService, validateAuthSessionService } from '../services/authServices';
import { logUnexpectedError } from '../logs/errorLogger';

export const authRouter: Router = express.Router();

authRouter.get('/session', async (req: Request, res: Response) => {
  const authSessionId: string | null = getRequestCookie(req, 'authSessionId');

  if (!authSessionId) {
    res.json({ isValidAuthSession: false });
    return;
  }

  if (!isValidUuid(authSessionId)) {
    removeRequestCookie(res, 'authSessionId');
    res.json({ isValidAuthSession: false });

    return;
  }

  await validateAuthSessionService(dbPool, req, res, { authSessionId });
});

authRouter.delete('/session', async (req: Request, res: Response) => {
  const authSessionId: string | null = getRequestCookie(req, 'authSessionId');

  if (!authSessionId) {
    res.json({});
    return;
  }

  removeRequestCookie(res, 'authSessionId');
  res.json({});

  await signOutService(dbPool, req, { authSessionId });
});
