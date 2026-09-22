import { Router } from 'express';
import connect from './connect';
import ping from './ping';
import data from './data';
import document from './document';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/', connect);

router.use('/', data);

router.use('/document/', document);

export default router;
