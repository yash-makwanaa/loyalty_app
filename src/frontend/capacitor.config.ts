import { CapacitorConfig } from '@capacitor/cli';

let config: CapacitorConfig;

const baseConfig: CapacitorConfig = {
  appId: 'com.playcent.casho',
  appName: 'Datalayer AI',
  overrideUserAgent: 'custom',
  server: {
    url: 'https://app.casho.co',
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['phone', 'google.com'],
    },
  },
};

switch (process.env['NODE_ENV']) {
  case 'staging':
    config = {
      ...baseConfig,
    };
    break;
  case 'production':
    config = {
      ...baseConfig,
    };
    break;
  default:
    config = baseConfig;
    break;
}

export default config;
