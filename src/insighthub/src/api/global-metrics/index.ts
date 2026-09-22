import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getGlobalMetrics } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getGlobalMetrics);

export default router;
