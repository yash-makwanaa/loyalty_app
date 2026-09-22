import { Router } from 'express';
import { placeOrder, view } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.post('/', requireAuth, placeOrder);

router.get('/', requireAuth, view);

export default router;
