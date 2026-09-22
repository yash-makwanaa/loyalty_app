import { Router } from 'express';
import { platformView } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/view/', requireAuth, platformView);


export default router;
