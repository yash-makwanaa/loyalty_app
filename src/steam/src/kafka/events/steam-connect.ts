import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../services';

@registerTopic(TOPICS.STEAM_CONNECTION)
class SteamConnection {
  static produce_steam_connected() {
    return 'STEAM_CONNECTED';
  }

  static consume_steam_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_steam_disconnected() {
    return 'STEAM_DISCONNECTED';
  }

  static consume_steam_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
}

export default SteamConnection;
