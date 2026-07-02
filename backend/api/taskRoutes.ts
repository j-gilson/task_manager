import { Router } from 'express';
import {
  createTaskController,
  deleteTaskController,
  getTaskController,
  listTaskHistoryController,
  listTasksController,
  updateTaskController,
} from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';

export const projectTaskRouter = Router({ mergeParams: true });
export const taskRouter = Router();

projectTaskRouter.use(requireAuth);
projectTaskRouter.get('/', listTasksController);
projectTaskRouter.post('/', createTaskController);

taskRouter.use(requireAuth);
taskRouter.get('/:taskId', getTaskController);
taskRouter.put('/:taskId', updateTaskController);
taskRouter.delete('/:taskId', deleteTaskController);
taskRouter.get('/:taskId/history', listTaskHistoryController);
