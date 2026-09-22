import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { createTokenInsight, deleteTokenInsight, getTokenInsights } from './controller';

const router: Router = Router();

router.post('/', requireAuth, createTokenInsight);

router.get('/', requireAuth, getTokenInsights);

router.delete('/:id', requireAuth, deleteTokenInsight);

export default router;
