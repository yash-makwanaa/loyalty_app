import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getFeed, getUserFeed, getGroupFeed } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getFeed);
router.get('/users/:userId', requireAuth, getUserFeed);
router.get('/groups/:groupId', requireAuth, getGroupFeed);

export default router;

