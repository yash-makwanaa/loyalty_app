import { logger } from '@cashoco/shared';
import * as grpc from '@grpc/grpc-js';
import jwt from 'jsonwebtoken';
import { UserPayload } from '../../utils/interfaces';

export function authInterceptor(methodDescriptor: any, call: any) {
  const listener = new grpc.ServerListenerBuilder()
    .withOnReceiveMetadata((metadata: grpc.Metadata, next) => {
      try {
        const authorization = metadata.toJSON()['authorization'][0]?.toString();
        const token = authorization?.split(' ')[1];
        if (token) {
          const decoded = jwt.verify(token, process.env.JWT_KEY!) as UserPayload;
          metadata.set('user', JSON.stringify(decoded));
        } else {
          throw new Error('Token not found');
        }
        return next(metadata);
      } catch (err) {
        logger.error(`${err}`);
        call.sendStatus({
          code: grpc.status.UNAUTHENTICATED,
          details: 'Not Authorized',
        });
      }
    })
    .build();
  const responder = new grpc.ResponderBuilder()
    .withStart((next) => {
      next(listener);
    })
    .build();
  return new grpc.ServerInterceptingCall(call, responder);
}
