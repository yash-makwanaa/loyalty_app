import { model, Schema, SchemaTypes } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface IDiscordUserConnection {
  id: string;
  userId: string;
  serverId: string;
}
const DiscordUserconnectionSchema: Schema = new Schema({
  id: { type: SchemaTypes.UUID, default: uuidv4, required: true, unique: true },
  userId: { type: String, required: true },
  serverId: { type: String, required: true },
});

DiscordUserconnectionSchema.index({ userId: 1, serverId: 1 }, { unique: true });

export const DiscordUserConnection = model<IDiscordUserConnection>(
  'DiscordUserServerConnection',
  DiscordUserconnectionSchema,
);

export interface IDiscordServer {
  id: string;
  discordServerId: string;
  discordServerName: string;
}

const DiscordServerSchema: Schema = new Schema({
  id: { type: String, default: uuidv4, required: true, unique: true },
  discordServerId: { type: String, required: true , unique : true},
  discordServerName: { type: String, required: true },
});

export const DiscordServer = model<IDiscordServer>('DiscordServer', DiscordServerSchema);
