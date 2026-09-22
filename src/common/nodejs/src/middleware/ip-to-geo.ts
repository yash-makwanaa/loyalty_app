import { NextFunction, Request, Response } from 'express';

export const ipToGeoMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ipinfoWrapper = req.app.locals.ipinfoWrapper;
    if (ipinfoWrapper) {
      const userIp = req.get(process.env.REQUEST_ORIGIN_HEADER!);
      const ipInfo = await ipinfoWrapper.lookupIp(userIp!);
      req.headers['Request-Country-Code'] = ipInfo.countryCode ?? 'XX';
    }
    next();
  } catch (error) {
    console.error('Error retrieving IP information:', error);
    throw Error('Error retrieving IP information');
  }
};
