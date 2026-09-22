import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { deleteReminders, getReminders } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getReminders);

router.delete('/:id/', requireAuth, deleteReminders);

export default router;
