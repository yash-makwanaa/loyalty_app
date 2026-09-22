import { logger } from '@cashoco/shared';
import axios from 'axios';
import { Buffer } from 'buffer';
import { CONSTANTS } from '../utils/constants';

export interface AblyMessageData {
  userId: string;
  eventType: string;
  data: any;
}

export async function publishMessageToAbly(messageData: AblyMessageData): Promise<void> {
  const apiKey = process.env.ABLY_API_KEY || ''; // Replace with your API key retrieval method
  const base64ApiKey = Buffer.from(apiKey).toString('base64');
  const url = `https://rest.ably.io/channels/${messageData.userId}/messages`;

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Basic ${base64ApiKey}`,
  };

  const data = {
    name: CONSTANTS.PLATFORM_NAME,
    data: {
      type: messageData.eventType,
      ...messageData.data,
    },
  };

  try {
    const response = await axios.post(url, data, { headers });
    if (response.status === 201) {
      logger.info(`Message sent to Ably: ${JSON.stringify(data)}`);
    } else {
      logger.error(`Failed to send message to Ably: ${response.status} ${response.statusText}`);
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }
  } catch (error: any) {
    logger.error(`Error sending message to Ably: ${error.message}`);
    throw error;
  }
}
