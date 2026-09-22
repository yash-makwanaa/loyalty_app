import { EthereumPrivateKeyProvider } from '@web3auth/ethereum-provider';
import { SDK_MODE, Web3Auth } from '@web3auth/single-factor-auth';
import { BadRequestError, IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import bs58 from 'bs58';
import { Keypair } from '@solana/web3.js';
import { EVM_CHAIN_CONFIG, WEB3_AUTH_NETWORK, WALLET_SUPPORT } from '../utils';
import { CustomChainConfig } from '@web3auth/base';
import { Wallet } from 'ethers';
import { getED25519Key } from '@web3auth/modal';
import { UserWallet } from '../models';
import TOPICS from '../kafka/config';
import { encrypt } from '../utils/encryption';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

export const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
export class Web3AuthClient {
  private clientId = process.env.WEB3_AUTH_CLIENT_ID as string;

  private verifier = process.env.WEB3_VERIFIER as string;

  private web3authNetwork = WEB3_AUTH_NETWORK;

  private privateKeyProvider = new EthereumPrivateKeyProvider({
    config: { chainConfig: EVM_CHAIN_CONFIG as CustomChainConfig },
  });

  public verifyIdToken = async (idToken: string, phoneNumber: string, userId: string) => {
    const web3authClient = new Web3Auth({
      clientId: this.clientId,
      web3AuthNetwork: this.web3authNetwork,
      privateKeyProvider: this.privateKeyProvider,
      mode: SDK_MODE.NODE,
    });
    try {
      await web3authClient.init();
      await web3authClient.connect({
        verifier: this.verifier,
        verifierId: phoneNumber,
        idToken: idToken,
      });
    } catch (error) {
      logger.error('Error in connection to web3auth', error);
      throw new BadRequestError('Error while creating wallet');
    }
    await this.genWallets(web3authClient, userId);
  };
  private genWallets = async (client: Web3Auth, userId: string) => {
    const { privateKeyHex, ...evmWallet } = await this.getEVMWallet(client);
    const svmWallet = await this.getSVMWallet(privateKeyHex as string);
    for (const wallet of [svmWallet, evmWallet]) {
      await UserWallet.findOneAndUpdate(
        { userId, walletType: wallet.chain },
        {
          $setOnInsert: { userId },
          $set: {
            privateKey: wallet.privateKey,
            publicAddress: wallet.publicAddress,
          },
        },
        { upsert: true, new: true },
      );
    }
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.WEB3].produce_user_wallet_generated(),
      data: {
        userId,
        wallets: [svmWallet, evmWallet].map((x) => ({ ...x, privateKey: encrypt(x.privateKey) })),
      },
    };
    kafkaProducer.sendMessage(TOPICS.WEB3, kafkaEvent);
  };
  private getEVMWallet = async (client: Web3Auth) => {
    try {
      const privateKeyHex = await client.provider?.request({
        method: 'eth_private_key',
      });
      const wallet = new Wallet(privateKeyHex as string);
      const privateKey = wallet.privateKey;
      const publicAddress = wallet.address;
      return { privateKey, publicAddress, privateKeyHex, chain: WALLET_SUPPORT.EVM };
    } catch (error) {
      logger.error('Error in getting keys for wallet', error);
      throw new Error('Error in getting keys for EVM wallet');
    }
  };
  private getSVMWallet = async (evmPrivateKeyHex: string) => {
    // creating svm wallet using the private key hex of the evm wallet.
    try {
      const ed25519Key = getED25519Key(evmPrivateKeyHex);
      const solanaPrivateKeyHex = ed25519Key.sk.toString('hex');
      const solanaSecretKey = new Uint8Array(Buffer.from(solanaPrivateKeyHex, 'hex'));
      const solanaKeypair = Keypair.fromSecretKey(solanaSecretKey);
      return {
        privateKey: bs58.encode(solanaSecretKey),
        publicAddress: solanaKeypair.publicKey.toBase58(),
        chain: WALLET_SUPPORT.SVM,
      };
    } catch (error) {
      logger.error('Error in getting keys for wallet', error);
      throw new BadRequestError('Error in getting keys for wallet');
    }
  };
}
