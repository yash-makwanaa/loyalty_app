import { OAuth2Client } from 'google-auth-library';
import { logger, singleton } from '@cashoco/shared';
import { gmail, gmail_v1 } from '@googleapis/gmail';
import axios from 'axios';
import { QueryParams } from '../job-queue/interfaces';
import { calendar, calendar_v3 } from '@googleapis/calendar';
import { DailySummary } from '../tasks';
export interface MessageBatch {
  batchMessageIds: string[][];
  nextPageToken?: string | null;
}

export interface MessageContent {
  bodyDocument: string;
  messageId: string;
  messageDate: Date;
  messageHeaders?: {
    from: string;
    subject: string;
  };
}

export interface CalendarEventPayload {
  summary: string;
  description: string;
  startDate: Date;
  endDate: Date;
  timezone: string;
  accessToken: string;
  participants: string[];
}
export interface EmailEventPayload {
  to: string;
  subject?: string;
  body: string;
  accessToken: string;
}
@singleton
export class GoogleService {
  authClient = new OAuth2Client({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  });

  SCOPES = [
    'openid',
    'email',
    'https://www.googleapis.com/auth/gmail.modify',
    'https://www.googleapis.com/auth/calendar',
  ];

  generateAuthUrl(): string {
    return this.authClient.generateAuthUrl({
      access_type: 'offline',
      scope: this.SCOPES,
    });
  }

  async getToken(
    code: string,
  ): Promise<{ accessToken: string; refreshToken: string; idToken: string }> {
    try {
      const val = await this.authClient.getToken(code);
      if (
        !val.tokens ||
        !val.tokens.access_token ||
        !val.tokens.refresh_token ||
        !val.tokens.id_token
      ) {
        throw new Error('The code is invalid');
      }
      return {
        refreshToken: val.tokens.refresh_token,
        accessToken: val.tokens.access_token,
        idToken: val.tokens.id_token,
      };
    } catch (err) {
      throw new Error('The code is invalid');
    }
  }

  async verifyIDToken(idToken: string): Promise<{ email: string }> {
    try {
      const verifier = await this.authClient.verifyIdToken({
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = verifier.getPayload();
      if (!payload) {
        throw new Error('Payload is Undefined in IDToken');
      }
      if (!payload.email) {
        throw new Error('The email address undefined in IDToken.');
      }

      return { email: payload.email };
    } catch (error) {
      logger.error(`Invalid IDToken ${JSON.stringify(error)}`);
      throw new Error(`Invalid IDToken ${JSON.stringify(error)}`);
    }
  }

  async getAccountForToken(accessToken: string): Promise<{ email: string }> {
    try {
      this.authClient.setCredentials({
        access_token: accessToken,
      });
      const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
      const mail = gmail(options);
      const profile = await mail.users.getProfile({ userId: 'me' });
      if (!profile.data.emailAddress) {
        throw new Error('The email address cannot be fetched.');
      }
      return { email: profile.data.emailAddress };
    } catch (err) {
      logger.error(`The email address cannot be fetched. error: ${JSON.stringify(err)}`);
      throw new Error('The email address cannot be fetched.');
    }
  }

  async getAccessTokenForRefreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      this.authClient.setCredentials({
        refresh_token: refreshToken,
      });
      const val = await this.authClient.getAccessToken();
      if (!val.token) {
        throw new Error('The refresh Token is not valid in val');
      }
      return { accessToken: val.token };
    } catch (err) {
      logger.error(`The refresh Token is not valid ${JSON.stringify(err)}`);
      throw new Error(`The refresh Token is not valid ${JSON.stringify(err)}`);
    }
  }

  // Create Gmail Batch request from list of messages ID's and parse it's response.
  // Message Batch is on length Max 50.
  async createBatchReqAndParseRes(
    batchMessageIds: string[],
    accessToken: string,
    getHeaders = false,
  ): Promise<MessageContent[]> {
    const currentBatchData: MessageContent[] = [];

    if (batchMessageIds?.length) {
      const boundary = 'batch_messages';
      let batchRequestBody = '';
      batchMessageIds.forEach((batchMessageId) => {
        batchRequestBody +=
          `--${boundary}\r\nContent-Type: application/http\r\n\r\n` +
          `GET /gmail/v1/users/me/messages/${batchMessageId}?format=full HTTP/1.1\r\n` +
          `Authorization:Bearer ${accessToken}\r\n\r\n`;
      });
      batchRequestBody += `--${boundary}--`;
      const headers = {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/mixed; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(batchRequestBody, 'utf-8'),
      };
      try {
        const batchResponse = await axios.post(
          'https://www.googleapis.com/batch/gmail/v1',
          batchRequestBody,
          { headers },
        );
        const batchItems = batchResponse.data.split('--batch');

        batchItems.forEach((item: string) => {
          const [headers, content] = item.split('Vary: Referer');
          if (content) {
            try {
              const parsedContent = JSON.parse(content);
              let messageDate: Date = new Date();
              const messageHeaders: any = {};
              for (const header of parsedContent.payload.headers) {
                if (header.name === 'Date') {
                  messageDate = new Date(header.value);
                }
                if (getHeaders && header.name === 'Subject') {
                  messageHeaders.subject = header.value;
                }
                if (getHeaders && header.name === 'From') {
                  messageHeaders.from = header.value;
                }
              }
              const messageId = parsedContent.id;
              const bodyDocument = this._retrieveHTMLDoc(parsedContent.payload);

              currentBatchData.push({
                bodyDocument,
                messageId,
                messageDate,
                messageHeaders,
              });
            } catch (error) {
              logger.error('Error while processing individual batch item response');
            }
          }
        });
      } catch (error) {
        logger.error(`Error in createBatchReqAndParseRes ${JSON.stringify(error)}`);
      }
    }
    return currentBatchData;
  }

  async getBatchMessages(
    queryparam: QueryParams,
    accessToken: string,
    nextPageToken?: string,
  ): Promise<MessageBatch> {
    this.authClient.setCredentials({
      access_token: accessToken,
    });
    const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
    const mail = gmail(options);
    logger.info(
      `Requesting messages list call with query param : ${JSON.stringify(
        queryparam,
      )} and next page token ${nextPageToken}}`,
    );
    try {
      const queryParts = [
        queryparam.from ? `from:${queryparam.from}` : null,
        queryparam.subject ? `subject:${queryparam.subject}` : null,
        queryparam.after ? `after:${queryparam.after}` : null,
        queryparam.before ? `before:${queryparam.before}` : null,
        queryparam.in ? `in:${queryparam.in}` : null,
      ];
      const q = queryParts.filter(Boolean).join(' ');
      const response = await mail.users.messages.list({
        userId: 'me',
        q: q,
        maxResults: 500,
        pageToken: nextPageToken,
      });
      const batchsize = 30;
      const batchMessageIds: string[][] = [];
      const userMessages = response.data.messages;
      const newNextPageToken = response.data.nextPageToken;
      if (userMessages?.length) {
        // Get the message Ids
        const messageIds = userMessages
          .map((message) => message.id)
          .filter((id): id is string => !!id);

        for (let i = 0; i < messageIds.length; i += batchsize) {
          batchMessageIds.push(messageIds.slice(i, i + batchsize));
        }
        return { batchMessageIds, nextPageToken: newNextPageToken };
      } else {
        return { batchMessageIds: [], nextPageToken: newNextPageToken };
      }
    } catch (error) {
      logger.error('Error fetching messages:', error);
      return { batchMessageIds: [], nextPageToken: undefined };
    }
  }
  private _retrieveHTMLDoc(payload: any) {
    let accumulatedHtml = '';
    if (payload.mimeType === 'text/html') {
      if (payload.body) {
        accumulatedHtml += Buffer.from(payload.body.data, 'base64').toString();
      }
    }
    if (payload.parts) {
      for (const part of payload.parts) {
        accumulatedHtml += this._retrieveHTMLDoc(part);
      }
    }
    return accumulatedHtml;
  }
  async getCalendarEvents(data: { accessToken: string }) {
    logger.info(`Fetching calendar events for user.`);
    this.authClient.setCredentials({
      access_token: data.accessToken,
    });
    const options: calendar_v3.Options = {
      auth: this.authClient,
      version: 'v3',
    };
    const currentDate = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(currentDate.getDate() + 7);
    const calendarInstance = calendar(options);
    const resultData = [];
    let nextPageToken = undefined;
    do {
      const result: any = await calendarInstance.events.list({
        calendarId: 'primary',
        timeMin: currentDate.toISOString(),
        timeMax: nextWeekDate.toISOString(),
        pageToken: nextPageToken,
      });
      if (result?.data?.items && result.data.items.length > 0) {
        resultData.push(...result.data.items);
      }
      nextPageToken = result.data.nextPageToken;
    } while (nextPageToken);
    return resultData;
  }

  async createCanlendarEvent(data: {
    summary: string;
    description: string;
    startDate: string;
    endDate: string;
    timezone: string;
    accessToken: string;
    participants: string[];
  }) {
    logger.info(`Creating calendar event for user with topic ${data.summary}.`);
    this.authClient.setCredentials({
      access_token: data.accessToken,
    });
    const options: calendar_v3.Options = {
      auth: this.authClient,
      version: 'v3',
    };
    const calendarInstance = calendar(options);
    const event: any = {
      summary: data.summary,
      description: data.description,
      start: {
        dateTime: data.startDate,
        timeZone: data.timezone,
      },
      end: {
        dateTime: data.endDate,
        timeZone: data.timezone,
      },
      reminders: {
        useDefault: false,
        overrides: [{ method: 'popup', minutes: 24 * 60 }],
      },
    };
    if (data.participants.length > 0) {
      event.attendees = [];
      for (const participant of data.participants) {
        event.attendees.push({ email: participant });
      }
    }
    try {
      const result: any = await calendarInstance.events.insert({
        auth: this.authClient,
        calendarId: 'primary',
        requestBody: event,
      });
      return result;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }
  async sendMail(data: { accessToken: string; to: string; subject: string; body: string }) {
    logger.info(`Send email from user to ${data.to}`);
    this.authClient.setCredentials({
      access_token: data.accessToken,
    });
    const emailLines = [
      `To: ${data.to}`,
      `Subject: ${data.subject}`,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      data.body,
    ];
    const requestBody = this.createMailData(emailLines);

    const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
    const mail = gmail(options);
    const result = await mail.users.messages.send({
      auth: this.authClient,
      userId: 'me',
      requestBody: { raw: requestBody },
    });
    return result.data;
  }
  async saveDraftMail(data: { accessToken: string; to?: string; subject?: string; body: string }) {
    logger.info(`Drafting a mail for user.`);
    this.authClient.setCredentials({
      access_token: data.accessToken,
    });
    const emailLines = [
      data.to ? `to: ${data.to}` : null,
      data.subject ? `Subject: ${data.subject}` : null,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      data.body,
    ];
    const body = this.createMailData(emailLines);

    const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
    const mail = gmail(options);
    const result = await mail.users.drafts.create({
      auth: this.authClient,
      userId: 'me',
      requestBody: { message: { raw: body } },
    });
    return result.data;
  }
  async getDraftMails(queryparam: QueryParams, accessToken: string) {
    logger.info(`Fetching draftMails for user`);
    this.authClient.setCredentials({
      access_token: accessToken,
    });
    const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
    const mail = gmail(options);
    logger.info(`Requesting messages list call with query param : ${JSON.stringify(queryparam)}`);
    try {
      const queryParts = [
        queryparam.from ? `from:${queryparam.from}` : null,
        queryparam.subject ? `subject:${queryparam.subject}` : null,
        queryparam.after ? `after:${queryparam.after}` : null,
        queryparam.before ? `before:${queryparam.before}` : null,
        queryparam.in ? `in:${queryparam.in}` : null,
      ];
      const q = queryParts.filter(Boolean).join(' ');
      const response = await mail.users.drafts.list({
        userId: 'me',
        q: q,
      });
      return response.data.drafts;
    } catch (error) {
      logger.error('Error sending draft:', error);
    }
  }
  async sendDraftMail(draftId: string, accessToken: string) {
    logger.info(`Sending an draft for user`);
    try {
      this.authClient.setCredentials({
        access_token: accessToken,
      });
      const mail = gmail({ version: 'v1', auth: this.authClient });

      const sendResponse = await mail.users.drafts.send({
        userId: 'me',
        requestBody: {
          id: draftId,
        },
      });
      return sendResponse.data;
    } catch (error: any) {
      logger.error('Error sending draft:', error.message);
      throw error;
    }
  }
  async getEmails(queryparam: QueryParams, accessToken: string) {
    this.authClient.setCredentials({
      access_token: accessToken,
    });
    const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
    const mail = gmail(options);
    logger.info(`Requesting messages list call with query param : ${JSON.stringify(queryparam)}`);
    try {
      const queryParts = [
        queryparam.from ? `from:${queryparam.from}` : null,
        queryparam.subject ? `subject:${queryparam.subject}` : null,
        queryparam.after ? `after:${queryparam.after}` : null,
        queryparam.before ? `before:${queryparam.before}` : null,
        queryparam.in ? `in:${queryparam.in}` : null,
      ];
      const q = queryParts.filter(Boolean).join(' ');
      const response = await mail.users.messages.list({
        userId: 'me',
        q: q,
      });
      return response.data.messages;
    } catch (error) {
      logger.error('Error sending draft:', error);
      throw error;
    }
  }
  async replyToEmail(data: { accessToken: string; to: string; subject: string; body: string }) {
    try {
      logger.info(`Replyig to user's latest email with Subject: ${data.subject}`);

      this.authClient.setCredentials({
        access_token: data.accessToken,
      });
      const mails = await this.getEmails({ in: 'all' }, data.accessToken);
      const id = mails ? mails[0].id : '';
      const threadId = mails ? mails[0].threadId : '';
      const options: gmail_v1.Options = { version: 'v1', auth: this.authClient };
      const mail = gmail(options);
      // Construct the raw email for the reply
      const emailLines = [
        `to: ${data.to}`,
        `Subject: ${data.subject}`,
        `In-Reply-To: ${id}`,
        `References: ${id}`,
        'Content-Type: text/plain; charset=UTF-8',
        '',
        data.body,
      ];
      const body = this.createMailData(emailLines);

      const response = await mail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: body,
          threadId,
        },
      });
      return response.data;
    } catch (error: any) {
      logger.error('Error replying to email:', error.message);
      throw error;
    }
  }
  createMailData(data: any): string {
    const email = data.filter(Boolean).join('\n');
    const base64EncodedEmail = Buffer.from(email)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    return base64EncodedEmail;
  }
  async markStar(data: { accessToken: string }) {
    try {
      logger.info(`Marking user's latest mail as star.`);

      this.authClient.setCredentials({
        access_token: data.accessToken,
      });
      const mail = gmail({ version: 'v1', auth: this.authClient });
      const mails = await this.getEmails({ in: 'all' }, data.accessToken);
      const id = mails ? mails[0].id : '';
      const sendResponse = await mail.users.messages.modify({
        userId: 'me',
        id: id as string,
        requestBody: {
          addLabelIds: ['STARRED'],
        },
      });
      return sendResponse.data;
    } catch (error: any) {
      logger.error('Error sending draft:', error.message);
      throw error;
    }
  }
  async archieveMail(messageId: string, accessToken: string) {
    try {
      this.authClient.setCredentials({
        access_token: accessToken,
      });
      const mail = gmail({ version: 'v1', auth: this.authClient });

      const sendResponse = await mail.users.messages.modify({
        userId: 'me',
        id: messageId,
        requestBody: {
          removeLabelIds: ['INBOX'],
        },
      });
      return sendResponse.data;
    } catch (error: any) {
      logger.error('Error sending draft:', error.message);
      throw error;
    }
  }
  async deleteMail(messageId: string, accessToken: string) {
    try {
      this.authClient.setCredentials({
        access_token: accessToken,
      });
      const mail = gmail({ version: 'v1', auth: this.authClient });

      const sendResponse = await mail.users.messages.delete({
        userId: 'me',
        id: messageId,
      });
      return sendResponse.data;
    } catch (error: any) {
      logger.error('Error sending draft:', error.message);
      throw error;
    }
  }
  async updateCalendarEvent(eventData: CalendarEventPayload, eventId: string) {
    this.authClient.setCredentials({
      access_token: eventData.accessToken,
    });
    const options: calendar_v3.Options = {
      auth: this.authClient,
      version: 'v3',
    };
    const calendarInstance = calendar(options);
    const event: any = {
      summary: eventData.summary,
      description: eventData.description,
      start: {
        dateTime: eventData.startDate.toISOString(),
        timeZone: eventData.timezone,
      },
      end: {
        dateTime: eventData.endDate.toISOString(),
        timeZone: eventData.timezone,
      },
    };
    if (eventData.participants.length > 0) {
      event.attendees = [];
      for (const participant of eventData.participants) {
        event.attendees.push({ email: participant });
      }
    }
    try {
      const result: any = await calendarInstance.events.update({
        calendarId: 'primary',
        eventId: eventId,
        requestBody: event,
      });
      return result;
    } catch (error) {
      logger.error(JSON.stringify(error));
      throw error;
    }
  }

}
