import { Router } from 'express';
import { exchangeExecute, exchangeQuote } from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.post('/execute/', requireAuth, exchangeExecute);

router.post('/get-quote/', requireAuth, exchangeQuote);

export default router;
