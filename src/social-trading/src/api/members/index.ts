import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getGroupMembers } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getGroupMembers);

export default router;

