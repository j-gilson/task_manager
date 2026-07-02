import 'dotenv/config';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { apiRouter } from './api/index.js';
import { healthRouter } from './api/healthRoutes.js';
import { sendError } from './controllers/response.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const frontendPath = join(__dirname, '../../frontend/dist');
const frontendIndex = join(frontendPath, 'index.html');

app.use(express.json());

app.use(healthRouter);
app.use('/api', apiRouter);
app.use('/api', (_req, res) => {
  sendError(res, 404, 'NOT_FOUND', 'Rota da API não encontrada');
});
app.use(errorHandler);

if (existsSync(frontendIndex)) {
  app.use(express.static(frontendPath));

  app.get('*', (_req, res) => {
    res.sendFile(frontendIndex);
  });
} else {
  app.get('*', (_req, res) => {
    sendError(
      res,
      404,
      'FRONTEND_BUILD_NOT_FOUND',
      'Build do frontend não encontrado. Execute npm run build antes de iniciar em produção.',
    );
  });
}

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
