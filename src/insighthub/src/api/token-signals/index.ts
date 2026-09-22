import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getTokenSignals} from './controller';

const router: Router = Router();

router.get('/', requireAuth, getTokenSignals);

export default router;
