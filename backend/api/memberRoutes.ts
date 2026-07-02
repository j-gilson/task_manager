import { Router } from 'express';
import {
  addMemberController,
  listMembersController,
  removeMemberController,
} from '../controllers/memberController.js';
import { requireAuth } from '../middleware/auth.js';

export const memberRouter = Router({ mergeParams: true });

memberRouter.use(requireAuth);
memberRouter.get('/', listMembersController);
memberRouter.post('/', addMemberController);
memberRouter.delete('/:userId', removeMemberController);
