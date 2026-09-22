export interface NotificationContent {
  notification: {
    title: string;
    body: string;
  };
  data?: {
    actionType: string;
    action: string;
    platformKey: string;
  };
  topic: string;
}
