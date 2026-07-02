import { Router } from 'express';
import {
  createProjectController,
  deleteProjectController,
  getProjectController,
  listProjectsController,
  updateProjectController,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';

export const projectRouter = Router();

projectRouter.use(requireAuth);
projectRouter.get('/', listProjectsController);
projectRouter.post('/', createProjectController);
projectRouter.get('/:projectId', getProjectController);
projectRouter.put('/:projectId', updateProjectController);
projectRouter.delete('/:projectId', deleteProjectController);
