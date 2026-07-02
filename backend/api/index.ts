import { Router } from 'express';
import { authRouter } from './authRoutes.js';
import { memberRouter } from './memberRoutes.js';
import { projectRouter } from './projectRoutes.js';
import { projectTaskRouter, taskRouter } from './taskRoutes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/projects/:projectId/members', memberRouter);
apiRouter.use('/projects/:projectId/tasks', projectTaskRouter);
apiRouter.use('/projects', projectRouter);
apiRouter.use('/tasks', taskRouter);
