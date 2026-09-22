import { Router } from 'express';
import { rewards, dailyReward, view } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/view/', requireAuth , view);

router.post('/daily/', requireAuth, dailyReward);

router.get('/:platform?/', requireAuth, rewards);

export default router;
