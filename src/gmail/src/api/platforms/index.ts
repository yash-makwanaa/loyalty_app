import { Router } from 'express';
import { getRecords, platformView } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/view/', requireAuth, platformView);

router.get('/records/', requireAuth, getRecords);

export default router;
