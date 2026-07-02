import { Router } from 'express';
import { sendSuccess } from '../controllers/response.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  sendSuccess(res, 'Servidor ativo', { status: 'ok' });
});
