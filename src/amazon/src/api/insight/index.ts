import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { insight } from './controller';

const router: Router = Router();

router.get('/', requireAuth, insight);

export default router;