export enum CONSTANTS {
  PLATFORM_NAME = 'task-hub',
  DEFAULT_LIST = 'TO-DOS',
  CRYPTO_LIST = 'CRYPTO',
  RECONNECT_INTERVAL_IN_MS = 43200000, // 12 hours
  PRICE_UPDATE_INTERVAL_IN_MS = 60000, // 1 minute
}
export enum JOB_TYPES {
  ASSISTANT = 'assistant',
  ALERT = 'alert',
  EXECUTE_ALERT = 'execute_alert',
  EXECUTE_REMINDER = 'execute_reminder',
}
export enum ALERT_TYPES {
  DROP = 'drop',
  RISE = 'rise',
}

export enum ALERT_STATUS {
  CREATED = 'created',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}
export enum DEFAULT_TOKENS {
  BTC = 'btcusdt',
  ETH = 'ethusdt',
  SOL = 'solusdt',
}

export enum INTENT_TYPES {
  ACTION = 'action',
  NOTIFY = 'notify',
}
