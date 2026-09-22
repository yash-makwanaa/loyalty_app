import { Router } from 'express';
import { constructConnectUrl, deactivateAccount } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/connect/', requireAuth, constructConnectUrl);

router.post('/deactivate-account/', requireAuth, deactivateAccount);


export default router;
