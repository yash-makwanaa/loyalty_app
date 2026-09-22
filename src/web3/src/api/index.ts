import { Router } from 'express';
import wallet from './wallet';
// import assistant from './assistant';
import token from './token';
import exchange from './exchange';
import support from './chain-support';

const router: Router = Router();

router.use('/token/', token);

router.use('/chains/', support);

router.use('/exchange/', exchange);

router.use('/', wallet);

// router.use('/assistant/', assistant);

export default router;
