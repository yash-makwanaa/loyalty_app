import { Router } from 'express';
import groupsRouter from './groups';
import feedRouter from './feed';
import membersRouter from './members';

const router: Router = Router();

router.use('/groups', groupsRouter);
router.use('/groups/:groupId/members', membersRouter);
router.use('/feed', feedRouter);

export default router;

