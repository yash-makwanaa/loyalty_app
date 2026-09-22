from datetime import datetime, timezone
import grpc

from typing import Annotated
from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson

from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key
from app.agents.calendar.grpc_build import calendar_pb2, calendar_pb2_grpc
from app.utils import channel, model

stub = calendar_pb2_grpc.CalendarStub(channel)


class CreateEventSchema(BaseModel):
    timezone: Annotated[str, Field(
        description="""The timezone for which the event is to be created.
                    If not provided, use the default one from the fetch_current_utc_time tool."""
    )]
    summary: Annotated[str, Field(
        description="Summary of the event."
    )]
    description: Annotated[str, Field(
        description="The event description. If user havent provided any description, automatically create it based on the summary."
    )]
    startDate: Annotated[str, Field(
        description="The start date and time of the event in ISO 8601 format (e.g., '2025-01-06T10:00:00Z')."
    )]
    endDate: Annotated[str, Field(
        description="The end date and time of the event in ISO 8601 format (e.g., '2025-01-06T10:00:00Z')."
    )]
    participants: Annotated[list[str], Field(
        description="The emails of the participants for the event."
    )]


def create_event(data: CreateEventSchema, config: RunnableConfig):
    """Create an calendar event for the customer."""
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    writer = get_stream_writer()
    writer({logs_key: f"Creating an event titled “{data.summary}."})
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = calendar_pb2.CreateEventRequest(
            **data.model_dump(), userId=user_id)
        response = stub.createEvent(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_events(config: RunnableConfig):
    """Fetch the upcomming events for the customer's calendar."""
    writer = get_stream_writer()
    writer({logs_key: f"Checking what's on your calendar."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = calendar_pb2.GetEventsRequest(
            userId=user_id,
        )
        response = stub.getEvents(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def fetch_current_utc_time(config: RunnableConfig):
    """Fetches the current UTC datetime as an ISO 8601 formatted string along with the default timezone."""
    try:
        time_zone = config["metadata"]["timezone"]
        return {"current_date_time_utc": datetime.now(timezone.utc).isoformat(), "timezone": time_zone}
    except Exception as e:
        return {"error": f"Error while getting currentTime {str(e)}"}


calendar_agent = create_react_agent(
    model,
    tools=[get_events, create_event, fetch_current_utc_time],
    name="calendar_agent",
    prompt="""You are a calendar manager. Use tools to get and create calendar events for users.
               Always call the 'fetch_current_utc_time' tool to get the current datetime and default timezone when creating new events.""",
)
