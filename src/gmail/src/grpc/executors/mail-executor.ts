import * as grpc from '@grpc/grpc-js';
import { mail } from '../build';
import {
  markStarAction,
  replyToEmailAction,
  saveDraftMailAction,
  sendMailAction,
  summarizeEmailsAction,
} from '../../actions';

export class MailExecutor extends mail.gmail.UnimplementedMailService {
  async sendMail(
    call: grpc.ServerUnaryCall<mail.gmail.SendMailRequest, mail.gmail.SendMailResponse>,
    callback: grpc.sendUnaryData<mail.gmail.SendMailResponse>,
  ): Promise<void> {
    const { userId, to, subject, body } = call.request.toObject();

    const result = await sendMailAction({
      userId: userId!,
      to: to!,
      subject: subject!,
      body: body!,
    });

    const response = mail.gmail.SendMailResponse.fromObject({ ...result });
    callback(null, response);
  }

  async summarizeMails(
    call: grpc.ServerUnaryCall<mail.gmail.SummarizeMailsRequest, mail.gmail.SummarizeMailsResponse>,
    callback: grpc.sendUnaryData<mail.gmail.SummarizeMailsResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();

    const result = await summarizeEmailsAction({
      userId: userId!,
    });

    const response = mail.gmail.SummarizeMailsResponse.fromObject({ ...result });
    callback(null, response);
  }

  async saveDraftMail(
    call: grpc.ServerUnaryCall<mail.gmail.SaveDraftMailRequest, mail.gmail.SaveDraftMailResponse>,
    callback: grpc.sendUnaryData<mail.gmail.SaveDraftMailResponse>,
  ): Promise<void> {
    const { userId, to, subject, body } = call.request.toObject();

    const result = await saveDraftMailAction({
      userId: userId!,
      to: to,
      subject: subject,
      body: body!,
    });

    const response = mail.gmail.SaveDraftMailResponse.fromObject({ ...result });
    callback(null, response);
  }

  async replyToMail(
    call: grpc.ServerUnaryCall<mail.gmail.ReplyToMailRequest, mail.gmail.ReplyToMailResponse>,
    callback: grpc.sendUnaryData<mail.gmail.ReplyToMailResponse>,
  ): Promise<void> {
    const { userId, to, subject, body } = call.request.toObject();

    const result = await replyToEmailAction({
      userId: userId!,
      to: to!,
      subject: subject!,
      body: body!,
    });

    const response = mail.gmail.ReplyToMailResponse.fromObject({ ...result });
    callback(null, response);
  }

  async markStar(
    call: grpc.ServerUnaryCall<mail.gmail.MarkStarRequest, mail.gmail.MarkStarResponse>,
    callback: grpc.sendUnaryData<mail.gmail.MarkStarResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();

    const result = await markStarAction({
      userId: userId!,
    });

    const response = mail.gmail.MarkStarResponse.fromObject({ ...result });
    callback(null, response);
  }
}
