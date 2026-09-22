import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getTopNodes, updateTodoItem, getChildNodes } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getTopNodes);

router.get('/:id/', requireAuth, getChildNodes);

router.post('/:id/', requireAuth, updateTodoItem);

export default router;
