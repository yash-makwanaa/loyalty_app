import { Router } from 'express';
import connect from './connect';
import document from './document';
import data from './data';
import ping from './ping';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/document/', document);

router.use('/', connect);

router.use('/', data);

export default router;
