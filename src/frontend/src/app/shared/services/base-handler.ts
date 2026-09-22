import { IMessage } from "./imessage";

export abstract class BaseHandler {
  abstract handleMessage(message: IMessage): void;
}
