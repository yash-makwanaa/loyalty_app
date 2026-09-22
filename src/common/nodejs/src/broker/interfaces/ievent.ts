// Events will follow this specific interface to be
// sent across via the message broker/ service bus
export interface IEvent {
  event_type: string;
  data: any;
  created_at?: string;
}
