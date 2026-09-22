import { WorkflowStep } from 'src/app/views/connection/services/agent-store.service';

export interface User {
  user_id?: string;
  display_name?: string;
  total_rewards?: number;
  connections?: {
    [id: string]: {
      state: string;
      last_updated: string;
      active_bonus?: number;
      last_activated?: string;
      last_deactivated?: string;
      accounts?: Account[];
    };
  };
  phone_number?: string;
  country?: Country;
  first_name?: string;
  last_name?: string;
  gender?: string;
  date_of_birth?: string;
  iso_code?: string;
  postal_code?: string;
  is_profile_created?: boolean;
  dailyRewardClaimedAt?: number;
  login_bonus?: number;
}

interface Account {
  account_id?: string;
  state?: string;
  last_activated?: string;
  last_updated?: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  user_id: string;
  created?: boolean;
  is_profile_created?: boolean;
}

export interface Country {
  name: string;
  dial_code: string;
  code: string;
  src: string;
}

export interface IpInfo {
  ip: string;
  countryCode: string;
}

export interface IpInfoApiResponse {
  ip: string;
  country: string;
}

export interface Device {
  device_identifier?: string;
  name?: string;
  model?: string;
  platform?: string;
  operating_system?: string;
  manufacturer?: string;
  language_code?: string;
  carrier?: string;
}

export interface AssistantMessage {
  content: string;
  role: string;
}

export interface LangEvent {
  content: string;
  name?: string;
  message_id?: string;
  id?: string;
}

export interface ChatMessage {
  name?: string;
  type: 'human' | 'ai';
  id?: string;
  tool_calls?: ToolCall[];
  content?: string;
}

export interface ToolCall {
  id?: string;
  name: string;
  args: any;
  success: boolean;
  result?: any;
  error?: any;
}

export interface AITaskCard {
  imgSrcset: string;
  text: string;
  placeholderText: string;
  type: number;
  agentPrompts: string[];
  actions?: WorkflowStep[];
  prompt?: string;
  tradeMessage?: string;
}

export interface Reminder {
  id: string;
  title: string;
  schedule_time: string;
  content: string;
  status: string;
}

export interface Todo {
  id: string;
  name: string;
  items?: Item[];
  checked: boolean;
}

export interface Item {
  id: string;
  name: string;
  checked: boolean;
}

export interface Wallet {
  walletType: string;
  publicAddress: string;
}

export interface Task {
  id: string;
  user_id: string;
  token_ticker: string;
  target_price: number;
  alert_type: string;
  status: 'created' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
  user_message: string;
  isExpanded?: boolean;
}

export class SwapCard {
  id?: string;
  transactionIds?: string[];
  sellTokenTicker?: string;
  sellTokenLogo?: string;
  buyTokenTicker?: string;
  buyTokenLogo?: string;
  amount?: number;
  isError?: boolean;
  status?: 'Pending' | 'Failed' | 'Done' | 'Not_Found' | 'Invalid';
  fromChain?: string;
  toChain?: string;
  sellTokenAddress?: string;
  buyTokenAddress?: string;
  error?: string;
  substatus?: string;
  substatusMessage?: string;
  toAmount?: string;
  toToken?: {
    decimals: number;
  };
}

export class TrendingToken {
  id?: string;
  isExpanded?: boolean;
  address?: string;
  decimals?: number;
  liquidity?: number;
  name?: string;
  symbol?: string;
  volume24hUSD?: number;
  volume24hChangePercent?: number;
  fdv?: number;
  marketcap?: number;
  rank?: number;
  price?: number;
  price24hChangePercent?: number;
  logo?: string;
}

export class TransferToken {
  id?: string;
  transactionId?: string;
  amount?: number;
  recipientAddress?: string;
  tokenTicker?: string;
  success?: boolean;
  tokenLogo?: string;
  status?: 'Pending' | 'Failed' | 'Successful';
}

export interface WalletBalance {
  id?: string;
  totalUSD: number;
  status: 'failed' | 'successful';
  success?: boolean;
  tokens: WalletTokens[];
}

export interface WalletTokens {
  address?: string;
  balance: number;
  logo: string;
  chainId?: string;
  name: string;
  symbol: string;
  priceUSD?: number;
  valueUSD: number;
  account: string;
  network: {
    name: string;
    chainId: number;
  };
}

export interface ToDoCard {
  id?: string;
  name: string;
  items: string[];
  userId: string;
}

export interface ReminderCard {
  id?: string;
  title: string;
  content: string;
  repeatPattern: string;
  maxIterations: number;
  scheduleDateTime: string;
  cooldownPeriodInSeconds: number;
}
