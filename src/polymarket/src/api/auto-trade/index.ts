import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { toggleAutoTrading } from './controller';

const router: Router = Router();

router.post('/', requireAuth, toggleAutoTrading);

export default router;
