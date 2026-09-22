import { inject, Injectable, InjectionToken } from '@angular/core';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { BaseHandler } from 'src/app/shared/services/base-handler';
import { IMessage } from 'src/app/shared/services/imessage';
import { registerInjectionToken } from 'src/app/shared/services/injection-token-registry.service';
import { getAblyWhaleTxSuccess, getWhaleTxSuccess } from '../state/whale-tx.actions';
export const FEATURE_NAME = 'insight-hub';

export const WhaleTxInjectToken: InjectionToken<BaseHandler> = new InjectionToken<BaseHandler>(
  FEATURE_NAME,
);

registerInjectionToken(FEATURE_NAME, WhaleTxInjectToken);

@Injectable()
export class WhaleTxHandler extends BaseHandler {
  private _store = inject(Store<AppState>);

  override handleMessage(message: IMessage): void {
    if (message.type === 'WHALE_TXS') {
      this.handleTaskCompleted(message.data);
    } else if (message.type === 'WHALE_POLY_TXS') {
      this.handleTaskCompleted(message.data);
    }
  }

  handleTaskCompleted(data: any) {
    const newMessage = {
      id: data.id,
      wallet_address: data.walletAddress,
      wallet_label: data.walletLabel,
      tx_hash: data.txHash,
      tx_type: data.txType,
      chain: data.chain,
      action: data.action,
      from_token: {
        address: data.fromToken.address,
        amount: data.fromToken.amount,
        amount_usd: data.fromToken.amountUsd,
        price_usd: data.fromToken.priceUsd,
        name: data.fromToken.name,
        ticker: data.fromToken.ticker,
        logo: data.fromToken.logo,
      },
      to_token: {
        address: data.toToken.address,
        amount: data.toToken.amount,
        amount_usd: data.toToken.amountUsd,
        price_usd: data.toToken.priceUsd,
        name: data.toToken.name,
        ticker: data.toToken.ticker,
        logo: data.toToken.logo,
      },
      created_at: data.createdAt,
    };

    this._store.dispatch(
      getAblyWhaleTxSuccess({
        messages: [newMessage],
      }),
    );
  }
}
