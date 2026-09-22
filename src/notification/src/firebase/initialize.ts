import * as admin from 'firebase-admin';
import { cert } from 'firebase-admin/app';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const serviceAccount = require('./serviceAccount.json');
admin.initializeApp({
  credential: cert(serviceAccount),
});
export default admin;
