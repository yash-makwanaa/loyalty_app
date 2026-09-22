import { UserWallet } from '../../models';
import { approveAllowances, approveNegRiskAllowances } from '../../services';
import { decrypt } from '../../utils';
import TOPICS from '../config';
import { IEvent, registerTopic } from '@cashoco/shared';

@registerTopic(TOPICS.WEB3)
class Web3 {
  static async consume_user_wallet_generated(message: IEvent) {
    const userId: string = message.data.user_id;
    const wallets: any[] = message.data.wallets;

    for (const wallet of wallets) {
      const privateKey = decrypt(wallet.private_key);

      if (wallet.chain === 'EVM') {
        await UserWallet.updateOne(
          { userId, walletType: wallet.chain },
          {
            $set: {
              privateKey,
              publicAddress: wallet.public_address,
            },
            $setOnInsert: {
              userId,
              walletType: wallet.chain,
              isAutoTradingEnabled: false,
            },
          },
          { upsert: true },
        );
        await approveAllowances(privateKey);
        await approveNegRiskAllowances(privateKey);
      }
    }
  }
}

export default Web3;
