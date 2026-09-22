import { Router } from 'express';
import ping from './ping';
import order from './order';
import token from './token';
import holding from './holding';
import transactions from './whale-txs';
import userwallet from './auto-trade';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/order/', order);

router.use('/holding/', holding);

router.use('/token/', token);

router.use('/whale-txs/', transactions);

router.use('/auto-trade/', userwallet);

export default router;
