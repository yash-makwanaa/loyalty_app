import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { getTokenInfo, getTokenList, getTrendingTokens, tokenSearch } from '../../actions';
import { getTokens, getToken, Token, getTokenBalance } from '@lifi/sdk';
import { CHAIN_SUPPORT } from '../../utils';
import { UserWallet } from '../../models';
import { initializeLifiConfig } from '../../actions/lifi/utils';

export const getBirdEyeToken = async (req: Request, res: Response) => {
  try {
    const tokenAddress = String(req.query.tokenAddress);
    const tokenTicker = String(req.query.tokenTicker);
    const chain = String(req.query.chain);
    const tokenInfo = await getTokenInfo({
      tokenAddress,
      tokenTicker,
      chain: chain,
    });
    res.json(tokenInfo).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching token info ${errorMessage}`);
    throw new BadRequestError(`Error fetching token info ${errorMessage}`);
  }
};

export const getTrending = async (req: Request, res: Response) => {
  try {
    const offset = +String(req.query.offset ?? 0);
    const limit = +String(req.query.limit ?? 20);
    const chain = String(req.query.chain);
    const tokens = await getTrendingTokens({
      offset,
      limit,
      chain: chain,
    });
    res.json(tokens).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching trending tokens ${errorMessage}`);
    throw new BadRequestError(`Error fetching trending tokens ${errorMessage}`);
  }
};

export const getTopGainers = async (req: Request, res: Response) => {
  try {
    const offset = +String(req.query.offset ?? 0);
    const limit = +String(req.query.limit ?? 20);
    const chain = String(req.query.chain);
    const tokens = await getTokenList({
      offset,
      limit,
      chain: chain,
      sortBy: 'price_change_24h_percent',
      minLiquidity: 100000,
    });
    res.json(tokens).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching top gainer tokens ${errorMessage}`);
    throw new BadRequestError(`Error fetching top gainer tokens ${errorMessage}`);
  }
};

export const getTopVolume = async (req: Request, res: Response) => {
  try {
    const offset = +String(req.query.offset ?? 0);
    const limit = +String(req.query.limit ?? 20);
    const chain = String(req.query.chain);
    const tokens = await getTokenList({
      offset,
      limit,
      chain: chain,
      sortBy: 'volume_24h_usd',
    });
    res.json(tokens).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching top volume tokens ${errorMessage}`);
    throw new BadRequestError(`Error fetching top volume tokens ${errorMessage}`);
  }
};

export const search = async (req: Request, res: Response) => {
  try {
    const token = String(req.query.token);
    const chain = String(req.query.chain);
    const tokens = await tokenSearch({ chain: chain, token });
    res.json(tokens).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error searching token ${errorMessage}`);
    throw new BadRequestError(`Error searching token ${errorMessage}`);
  }
};

export const searchByLifiChain = async (req: Request, res: Response) => {
  try {
    const chain = String(req.query.chain)?.toUpperCase();
    const offset = +String(req.query.offset ?? 0);
    const limit = +String(req.query.limit ?? 20);
    if (!chain || !CHAIN_SUPPORT[chain]) {
      throw new BadRequestError(`Chain not supported: ${chain}`);
    }
    const { tokens } = await getTokens({ chains: [CHAIN_SUPPORT[chain].lifi] });
    const result: Token[] = tokens[CHAIN_SUPPORT[chain].lifi].slice(offset, offset + limit);
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching tokens ${errorMessage}`);
    throw new BadRequestError(`Error fetching tokens  ${errorMessage}`);
  }
};

export const getLifiTokenInfo = async (req: Request, res: Response) => {
  try {
    const chain = String(req.query.chain)?.toUpperCase();
    const tokenAddress = String(req.query.tokenAddress);
    if (!chain || !CHAIN_SUPPORT[chain]) {
      throw new BadRequestError(`chain not supported: ${chain}`);
    }
    const token: Token = await getToken(CHAIN_SUPPORT[chain].lifi, tokenAddress);
    res.json(token).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching token ${errorMessage}`);
    throw new BadRequestError(`Error fetching token  ${errorMessage}`);
  }
};

export const getUserTokenBalance = async (req: Request, res: Response) => {
  try {
    const chain = String(req.query.chain)?.toUpperCase();
    const tokenAddress = String(req.query.tokenAddress);
    const userId = req.currentUser!.user_id;

    if (!chain || !CHAIN_SUPPORT[chain]) {
      throw new BadRequestError(`chain not supported: ${chain}`);
    }

    const token: Token = await getToken(CHAIN_SUPPORT[chain].lifi, tokenAddress);

    // Filter wallets based on chain type from CHAIN_SUPPORT in a single query
    const chainType = CHAIN_SUPPORT[chain].chainType;
    const filteredWallets = await UserWallet.find({
      userId: userId,
      walletType: chainType,
    });

    if (filteredWallets.length <= 0) {
      throw new BadRequestError(`No ${chainType} wallet found for this chain`);
    }

    const targetWallet = filteredWallets[0];
    console.log('Checking balance for wallet:', targetWallet.publicAddress);

    initializeLifiConfig(targetWallet.privateKey, userId, targetWallet.walletType);

    const balance = await getTokenBalance(targetWallet.publicAddress, token);

    const serializedBalance = balance
      ? {
          ...balance,
          amount: balance.amount?.toString(),
          blockNumber: balance.blockNumber?.toString(),
        }
      : null;

    res.json(serializedBalance).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching token balance ${errorMessage}`);
    throw new BadRequestError(`Error fetching token balance  ${errorMessage}`);
  }
};
