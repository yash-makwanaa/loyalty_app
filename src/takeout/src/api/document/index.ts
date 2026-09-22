import { Router } from 'express';
import { document, identity } from './controller';
import { requireAuth } from '@cashoco/shared';
import multer from 'multer';

const router: Router = Router();

const upload = multer({ limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/identity/', requireAuth, identity);

router.post('/file/', upload.single('document'), requireAuth, document);

export default router;
