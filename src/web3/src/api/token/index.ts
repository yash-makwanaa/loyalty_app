import { Router } from 'express';
import {
  getBirdEyeToken,
  getTrending,
  getTopGainers,
  getTopVolume,
  search,
  searchByLifiChain,
  getLifiTokenInfo,
  getUserTokenBalance,
} from './controller';
import { requireAuth } from '@cashoco/shared';

const router: Router = Router();

router.get('/info/', requireAuth, getBirdEyeToken);

router.get('/balance/', requireAuth, getUserTokenBalance);

router.get('/trending/', requireAuth, getTrending);

router.get('/top-gainer/', requireAuth, getTopGainers);

router.get('/top-volume/', requireAuth, getTopVolume);

router.get('/search/', requireAuth, search);

router.get('/lifi/search/', requireAuth, searchByLifiChain);

router.get('/lifi/info/', requireAuth, getLifiTokenInfo);

export default router;
