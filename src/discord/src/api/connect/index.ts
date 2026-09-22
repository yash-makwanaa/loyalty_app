import { Router } from 'express';
import { connect , deactivateAccount, verify} from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/connect/', requireAuth, connect);

router.post('/verify-code/', requireAuth, verify);

router.post('/deactivate-account/', requireAuth, deactivateAccount);

export default router;
