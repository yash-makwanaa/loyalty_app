import { Response, Request, NextFunction } from 'express';
import { convertToSnakeCase } from '../utils';

export function camelToSnake(req: Request, res: Response, next: NextFunction): void {
  const originalSend = res.send;

  res.send = function (payload: any): Response {
    if (typeof payload === 'string') {
      try {
        let json = JSON.parse(payload);
        json = convertToSnakeCase(json);
        return originalSend.call(this, JSON.stringify(json));
      } catch (e) {
        return originalSend.call(this, payload);
      }
    } else if (typeof payload === 'object' && payload !== null) {
      const transformedData = convertToSnakeCase(payload);
      return originalSend.call(this, transformedData);
    } else {
      return originalSend.call(this, payload);
    }
  };

  next();
}
