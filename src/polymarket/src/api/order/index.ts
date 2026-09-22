import { Router } from 'express';
import { placeOrderApi, cancelOrderApi, getOpenOrdersApi, orderStatusApi } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.delete('/:id/', requireAuth, cancelOrderApi);

router.get('/:id/', requireAuth, orderStatusApi);

router.post('/', requireAuth, placeOrderApi);

router.get('/', requireAuth, getOpenOrdersApi);

export default router;
