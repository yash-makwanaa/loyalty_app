import { Router } from 'express';
import verify from './verify';
import platformRouter from './platforms';
import ping from './ping';
// import assistant from './assistant';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

// router.use('/assistant', assistant);

router.use('/', verify);

router.use('/', platformRouter);

export default router;
