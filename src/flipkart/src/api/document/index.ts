import { Router } from 'express';
import { order, identity } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.post('/identity/', requireAuth, identity);

router.post('/order/', requireAuth, order);

export default router;
