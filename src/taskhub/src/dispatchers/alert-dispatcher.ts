import { logger, singleton } from '@cashoco/shared';
import { IUserAlert, UserAlert } from '../models';
import { ALERT_STATUS, INTENT_TYPES } from '../utils/constants';
import { BaseDispatcher } from './base-dispatcher';

@singleton
export class AlertDispatcher extends BaseDispatcher<
  IUserAlert & {
    userMessage: string;
    metadata: {
      intent: string;
      userInfo: {
        phone_number: string;
        country_code: string;
        timezone: string;
        device_id: string;
      };
    };
  }
> {
  public async execute(
    userAlert: IUserAlert & {
      userMessage: string;
      metadata: {
        intent: string;
        userInfo: {
          phone_number: string;
          country_code: string;
          timezone: string;
          device_id: string;
        };
      };
    },
  ) {
    try {
      const { access_token, thread_id } = await this.getAuthToken(
        userAlert.userId,
        userAlert.metadata.userInfo,
      );
      const langgraphClient = this.getLGClient(access_token);
      let message;
      if (userAlert.metadata.intent === INTENT_TYPES.NOTIFY) {
        message = `send notification to topic:${userAlert.userId}, title: Token ${userAlert.tokenTicker} reaches ${userAlert.targetPrice} price, create the content using the title`;
      } else if (userAlert.metadata.intent === INTENT_TYPES.ACTION) {
        message = userAlert.userMessage;
      } else {
        throw new Error(`Action type : ${userAlert.metadata.intent} is not supported`);
      }
      const success = await this.threadRun(message, thread_id, langgraphClient);
      const status = success ? ALERT_STATUS.COMPLETED : ALERT_STATUS.FAILED;
      await this.updateAlertStatus(userAlert.id, status);
    } catch (error: any) {
      await this.updateAlertStatus(userAlert.id, ALERT_STATUS.FAILED);
      const errorMessage = error.message || String(error);
      logger.error(`Error executing alert: ${errorMessage}`);
    }
  }

  private async updateAlertStatus(alertId: string, status: string) {
    const update = { status: status };
    await UserAlert.findOneAndUpdate({ id: alertId }, update, { new: true });
  }
}
