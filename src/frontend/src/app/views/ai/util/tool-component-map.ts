import { Type } from '@angular/core';
import { ToolComponent } from '../components/elements/tool-component/tool.component';
import { SwapListComponent } from '../components/elements/swap-list/swap-list.component';
import { TransferTokenListComponent } from '../components/elements/transfer-token-list/transfer-token-list.component';
import { WalletBalanceComponent } from '../components/elements/wallet-balance/wallet-balance.component';
import { TrendingTokenListComponent } from '../components/elements/trending-token-list/trending-token-list.component';
import { ToDoCardComponent } from '../components/elements/to-do-card/to-do-card.component';
import { ReminderCardComponent } from '../components/elements/reminder-card/reminder-card.component';

export const toolComponentMap = new Map<string, Type<InstanceType<typeof ToolComponent>>>();

toolComponentMap.set('exchange_tokens', SwapListComponent);
toolComponentMap.set('transfer', TransferTokenListComponent);
toolComponentMap.set('get_wallet_balance', WalletBalanceComponent);
toolComponentMap.set('get_trending_tokens', TrendingTokenListComponent);
toolComponentMap.set('add_to_do', ToDoCardComponent);
toolComponentMap.set('add_reminder', ReminderCardComponent);
