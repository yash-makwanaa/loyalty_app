import { Router } from 'express';
import { getUserHolding } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/', requireAuth, getUserHolding);

export default router;
