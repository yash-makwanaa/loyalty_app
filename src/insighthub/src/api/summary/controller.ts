import { Request, Response } from 'express';
import { getDailyInsight } from '../../actions';

export const getInsightSummary = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const dailyInsight = await getDailyInsight();
  res.json({ summary: dailyInsight.summary, audioUrl: dailyInsight.audioUrl }).status(200);
};
