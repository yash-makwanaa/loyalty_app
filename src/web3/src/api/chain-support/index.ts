import { Router } from 'express';
import { chainSupport } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/', requireAuth, chainSupport);

export default router;
