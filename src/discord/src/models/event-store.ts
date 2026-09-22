import { Schema, model } from "mongoose";

const eventStoreSchema: Schema = new Schema({
  eventType: { type: String, required: true },
  userId: { type: String, required: true },
  payload: { type: Object, required: true },
  createdAt: { type: Date, required: true , default:Date.now},
  trackerId: { type: String, required: true },
});
export const EventStore = model('EventStore', eventStoreSchema);