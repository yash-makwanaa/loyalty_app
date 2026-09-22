import { Router } from 'express';
import { view,exportPrivateKey } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/view/', requireAuth, view);

router.get('/export-key/', requireAuth, exportPrivateKey);

export default router;
