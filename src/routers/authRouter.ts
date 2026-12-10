import express, { Request, Response, Router } from 'express';
import { getRequestCookie, removeRequestCookie } from '../util/cookieUtils';
import { isValidUuid } from '../util/randomGenerator';
import { dbPool } from '../db/db';
import { validateAuthSessionService } from '../services/authServices';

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
