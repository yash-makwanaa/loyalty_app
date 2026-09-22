import { Router } from 'express';
import { profile, identity, viewingHistory } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.post('/identity/', requireAuth, identity);

router.post('/profile/', requireAuth, profile);

router.post('/viewing-history/', requireAuth, viewingHistory);

export default router;
