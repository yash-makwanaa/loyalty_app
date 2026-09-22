import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getWhaleTxs, getGroupedWhaleTxs } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getWhaleTxs);

router.get('/grouped/', requireAuth, getGroupedWhaleTxs);

export default router;
