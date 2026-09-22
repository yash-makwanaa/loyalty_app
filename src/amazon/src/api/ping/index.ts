import { Router } from 'express';
import { ping } from './controller';

const router: Router = Router();

router.get('/', ping);

export default router;
