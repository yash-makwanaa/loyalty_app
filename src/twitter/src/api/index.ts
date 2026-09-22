import { Router } from 'express';
import verify from './verify';
import data from './data';
import ping from './ping';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/', verify);

router.use('/', data);

export default router;
