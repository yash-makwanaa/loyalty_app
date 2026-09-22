import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { getRSSFeed } from './controller';

const router: Router = Router();

router.get('/', requireAuth, getRSSFeed);

export default router;
