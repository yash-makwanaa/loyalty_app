import { Router } from 'express';
import ping from './ping';
import assistant from './assistant';
import reminders from './reminders';
import toDos from './to-dos';
import alerts from './alerts';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/reminders', reminders);

router.use('/to-dos', toDos);

router.use('/alerts', alerts);

// router.use('/assistant', assistant);

export default router;
