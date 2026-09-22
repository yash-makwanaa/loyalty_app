import { Router } from 'express';
import { brands, brandDetail } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/', requireAuth, brands);

router.get('/:brandId/', requireAuth, brandDetail);

export default router;
