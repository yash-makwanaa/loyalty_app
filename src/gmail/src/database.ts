import { connect } from 'mongoose';
import { logger } from '@cashoco/shared';
import { platformsRegistry } from './platforms/';
import './platforms';

const {
  MONGO_INITDB_ROOT_USERNAME,
  MONGO_INITDB_ROOT_PASSWORD,
  MONGO_HOST,
  MONGO_PORT,
  MONGO_INITDB_DATABASE,
  MONGO_ENV
} = process.env;

const CONNECT_URI =
  `mongodb://${MONGO_INITDB_ROOT_USERNAME}:${MONGO_INITDB_ROOT_PASSWORD}` +
  `@${MONGO_HOST}:${MONGO_PORT}` +
  `/${MONGO_INITDB_DATABASE}`;

let options: any = {};
if (MONGO_ENV === 'cloud') {
  options = {
    ...options,
    directConnection: true,
    replicaSet: 'rs0',
    readPreference: 'secondaryPreferred',
    retryWrites: false,
    authMechanism: 'SCRAM-SHA-1',
  };
} else {
  options = {
    ...options,
    authSource: 'admin',
  };
}

const connectDB = async () => {
  const mongoURI: string = CONNECT_URI;
  try {
    await connect(mongoURI, options);
  } catch (err: any) {
    logger.error(`MongoDB cannot be connected: ${err}`);
    // Exit process with failure
    process.exit(1);
  }
  logger.info(`MongoDB connected...`);
};

export default connectDB;
