import { Router } from 'express';
import { getOrderBookApi, claimToken } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.post('/claim/', requireAuth, claimToken);

router.get('/:id/orderbook/', requireAuth, getOrderBookApi);

export default router;
