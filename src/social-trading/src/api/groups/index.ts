import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import {
  createGroup,
  getGroups,
  getMyGroups,
  getGroupById,
  joinGroup,
  joinGroupByInviteCode,
  leaveGroup,
  deleteGroup,
} from './controller';

const router: Router = Router();

router.post('/', requireAuth, createGroup);
router.get('/my-groups', requireAuth, getMyGroups);
router.get('/', requireAuth, getGroups);
router.get('/:groupId', requireAuth, getGroupById);
router.post('/join-by-code', requireAuth, joinGroupByInviteCode);
router.post('/:groupId/join', requireAuth, joinGroup);
router.delete('/:groupId/leave', requireAuth, leaveGroup);
router.delete('/:groupId', requireAuth, deleteGroup);

export default router;

