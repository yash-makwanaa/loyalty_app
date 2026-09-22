import { Router } from 'express';
import { connect, deactivateAccount } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/connect/', requireAuth, connect);

router.post('/deactivate-account/', requireAuth, deactivateAccount);

export default router;
