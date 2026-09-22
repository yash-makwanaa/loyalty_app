import { Router } from 'express';
import { requireAuth } from '@cashoco/shared';
import { assistant, fetchConversation } from './controller';

const router: Router = Router();

router.get('/chat-history/', requireAuth, fetchConversation);

router.post('/', requireAuth, assistant);

export default router;
