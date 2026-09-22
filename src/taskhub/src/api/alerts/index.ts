import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { deleteAlerts, getAlerts } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getAlerts);

router.put('/:id/', requireAuth, deleteAlerts);

export default router;
