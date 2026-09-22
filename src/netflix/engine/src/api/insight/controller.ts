import { logger } from '@cashoco/shared';
import { Request, Response } from 'express';
import { NetflixAccountProfile } from '../../models';
import { INSIGHT_TYPES } from '../../utils';

export const insight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  logger.info(`Request Id :${trackerId}`);
  const userId = req.currentUser?.user_id;
  const currentDate = new Date();
  const netflixProfiles = await NetflixAccountProfile.find(
    { userId: userId, insights: { $ne: {} } },
    { id: 1, _id: 0, insights: 1, name: 1 },
  );
  let result = [];
  if (netflixProfiles.length > 0) {
    result = [];
    for (let profile of netflixProfiles) {
      const startMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
      let labels: string[] = [];
      let data: number[] = [];
      while (startMonth <= currentDate) {
        const monthName = startMonth.toLocaleString('default', { month: 'short' });
        const month_year = `${startMonth.getFullYear()}-${(startMonth.getMonth() + 1)
          .toString()
          .padStart(2, '0')}`;
        if (profile.insights[month_year]) {
          data.push(profile.insights[month_year]);
        } else {
          data.push(0);
        }
        labels.push(monthName);
        startMonth.setMonth(startMonth.getMonth() + 1);
      }
      result.push({
        type: INSIGHT_TYPES.BAR,
        text: profile.name,
        subtext: 'Viewing insights',
        x_axis_label:'Month',
        y_axis_label:'Shows',
        labels,
        data,
        dataFound: true,
      });
    }
  } else {
    result.push({
      type: INSIGHT_TYPES.BAR,
      text: 'Netlflix',
      subtext: 'Viewing insights',
      x_axis_label:'Month',
      y_axis_label:'Shows',
      labels: [],
      data: [],
      dataFound: false,
    });
  }

  res.json(result).status(200);
};
