import { Request, Response } from 'express';
import { UserWallet } from '../../models';
import { BadRequestError, logger } from '@cashoco/shared';
import { getUserPortfolio } from '../../actions';
import { WALLET_SUPPORT } from '../../utils';

export const view = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  try {
    const userWallets = await UserWallet.find({ userId: userId });
    if (userWallets.length <= 0) {
      throw new BadRequestError('Wallet not found');
    }
    let addresses: string[] = [];
    const wallets = userWallets.map((wallet) => {
      addresses.push(wallet.publicAddress);
      {
        return { walletType: wallet.walletType + ' WALLET', publicAddress: wallet.publicAddress };
      }
    });
    const { totalUSD, tokens } = await getUserPortfolio(addresses);
    res
      .json({
        wallets: wallets,
        total: totalUSD,
        tokens: tokens,
      })
      .status(200);
  } catch (error) {
    logger.error('Error fetching wallets', error);
    throw new BadRequestError('Error fetching wallets');
  }
};
export const exportPrivateKey = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const wallet = req.query.wallet ?? WALLET_SUPPORT.SVM;
  if (!Object.values(WALLET_SUPPORT).includes(wallet as WALLET_SUPPORT)) {
    throw new BadRequestError(`Invalid wallet type ${wallet}`);
  }
  try {
    const userWallet = await UserWallet.findOneAndUpdate(
      { userId: userId, walletType: wallet },
      { lastExportedAt: new Date() },
      { new: true },
    );
    if (!userWallet) {
      throw new BadRequestError('Wallet not found');
    }
    res
      .json({
        wallet: userWallet.walletType + ' WALLET',
        privateKey: userWallet.privateKey,
        publicKey: userWallet.publicAddress,
        lastExportedAt: userWallet.lastExportedAt,
      })
      .status(200);
  } catch (error) {
    logger.error('Error fetching wallets', error);
    throw new BadRequestError('Error fetching wallets');
  }
};
