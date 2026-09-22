import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root',
})
export class CryptoService {
  private SOLANA_RPC_ENDPOINT = environment.rpcUrl;

  getTransactionStatus = async (txHash: string): Promise<'Pending' | 'Successful' | 'Failed'> => {
    const payload = {
      jsonrpc: '2.0',
      id: 1,
      method: 'getSignatureStatuses',
      params: [
        [txHash],
        {
          searchTransactionHistory: true,
        },
      ],
    };
    const response = await fetch(this.SOLANA_RPC_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`Error fetching status: ${response.statusText}`);
    }
    const result = await response.json();
    const statusInfo = result.result.value[0];
    if (!statusInfo) {
      return 'Pending';
    }
    const confirmationStatus = statusInfo.confirmationStatus;
    const err = statusInfo.err;
    if (err) {
      return 'Failed';
    }

    if (confirmationStatus === 'confirmed' || confirmationStatus === 'finalized') {
      return 'Successful';
    } else {
      return 'Pending';
    }
  };
}
