import * as grpc from '@grpc/grpc-js';
import { calendar } from '../build';
import { createCalendarEventAction, getCalendarEventsAction } from '../../actions';

export class CalendarExecutor extends calendar.gmail.UnimplementedCalendarService {
  async getEvents(
    call: grpc.ServerUnaryCall<calendar.gmail.GetEventsRequest, calendar.gmail.GetEventsResponse>,
    callback: grpc.sendUnaryData<calendar.gmail.GetEventsResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();

    const result = await getCalendarEventsAction({
      userId: userId!,
    });

    const response = calendar.gmail.GetEventsResponse.fromObject({ ...result });
    callback(null, response);
  }

  async createEvent(
    call: grpc.ServerUnaryCall<
      calendar.gmail.CreateEventRequest,
      calendar.gmail.CreateEventResponse
    >,
    callback: grpc.sendUnaryData<calendar.gmail.CreateEventResponse>,
  ): Promise<void> {
    const { userId, timezone, summary, description, startDate, endDate, participants } =
      call.request.toObject();

    const result = await createCalendarEventAction({
      userId: userId!,
      timezone: timezone!,
      summary: summary!,
      description: description!,
      startDate: startDate!,
      endDate: endDate!,
      participants: participants!,
    });

    const response = calendar.gmail.CreateEventResponse.fromObject({ ...result });
    callback(null, response);
  }
}
