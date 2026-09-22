import { Router } from 'express';
import reward from './reward';
import vouchers from './vouchers';
import withdrawls from './withdrawl';
import ping from './ping';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/withdrawls', withdrawls);

router.use('/vouchers', vouchers);

router.use('/', reward);

export default router;
