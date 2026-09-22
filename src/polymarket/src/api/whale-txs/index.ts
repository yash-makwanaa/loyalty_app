import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getWhaleTxs } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getWhaleTxs);

export default router;
