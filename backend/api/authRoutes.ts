import { Router } from 'express';
import { sendSuccess } from '../controllers/response.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.get('/me', requireAuth, (req, res, next) => {
  if (!req.auth) {
    next(new AppError(401, 'AUTH_REQUIRED', 'Sessao invalida ou expirada'));
    return;
  }

  sendSuccess(res, 'Sessao valida', {
    id: req.auth.user.id,
    email: req.auth.user.email ?? null,
  });
});
