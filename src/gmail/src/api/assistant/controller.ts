import { Request, Response } from 'express';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils/constants';
import { BadRequestError } from '@cashoco/shared';
import { Agent } from '../../tools/agent';

export const assistant = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const message = req.body.message;
  const timezone = req.body.timezone;
  const queue = getQueue();
  queue.add('fetch_all_data', {
    userId: userId,
    trackerId: trackerId,
    message: message,
    timezone: timezone,
    type: JOB_TYPES.ASSISTANT,
  });
  res.json({ message: 'ok' }).status(200);
};

export const fetchConversation = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  if (!userId) {
    throw new BadRequestError('The user id is invalid.');
  }
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);

  const agent = await Agent.getInstance();

  const messageHistory = await agent.getHistoryMessages(userId);

  const startIndex = Math.max(0, messageHistory.length - offset - limit); // Start from end minus offset and limit
  const endIndex = Math.max(0, messageHistory.length - offset); // End just before the skipped messages

  const selectedMessages = messageHistory.slice(startIndex, endIndex).reverse();
  const responseFormat = selectedMessages.map((message) => ({
    role: message.getType(),
    content: message.content,
  }));

  res.json(responseFormat).status(200);
};
