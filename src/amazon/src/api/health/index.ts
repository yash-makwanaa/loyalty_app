import { Router } from 'express';
import { live, ready } from './controller';

const router: Router = Router();

router.get('/live/', live);
router.get('/ready/', ready);

export default router;
