import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getInsightSummary } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getInsightSummary);

export default router;
