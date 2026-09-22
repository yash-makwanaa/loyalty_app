import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { createMarketInsight, deleteMarketInsight, getMarketInsights } from './controller';

const router: Router = Router();

router.post('/', requireAuth, createMarketInsight);

router.get('/', requireAuth, getMarketInsights);

router.delete('/:id', requireAuth, deleteMarketInsight);

export default router;
