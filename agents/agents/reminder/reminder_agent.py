from typing import Annotated
from datetime import datetime, timezone
from uuid import uuid4
import grpc

from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field

from app.agents.reminder.grpc_build import reminder_pb2, reminder_pb2_grpc
from app.utils import channel, model

stub = reminder_pb2_grpc.ReminderStub(channel)

DEFAULT_LIST = 'TO-DOS'


class ReminderSchema(BaseModel):
    title: Annotated[str, Field(description="The title for the reminder")]
    intent: Annotated[str, Field(
        description="The intent of the alert. Choose from 'notify' or 'action' where notify is used when just need to notify user and action when have to perform some action."
    )]
    content: Annotated[str, Field(
        description="""Defines the content of the reminder based on the intent.
        - When **intent** is `'notify'`: This is the message that will be shown in the notification. If no content is provided, generate a one-liner based on the title.
        - When **intent** is `'action'`: The content should specify the exact action to be performed when the reminder is triggered."""
    )]
    scheduleDateTime: Annotated[str, Field(
        description="""The exact date and time when the reminder will trigger for the first time with reference to current date.
        - If the reminder is **one-time**, this is the only execution time.
        - If the reminder is **recurring**, this marks the first future occurrence, ensuring it does not start immediately.
        The first execution should be **now + interval time**.""")]

    repeatPattern: Annotated[str, Field(
        description="""Provide the reminder time in **UTC format** and convert it into the appropriate repeat pattern based on the user's request.
        The repeat pattern consists of six fields: * * * * * *  
        - 1st *: Second (0 - 59, optional)  
        - 2nd *: Minute (0 - 59)  
        - 3rd *: Hour (0 - 23)  
        - 4th *: Day of the month (1 - 31, 'L' for the last day of the month)  
        - 5th *: Month (1 - 12)  
        - 6th *: Day of the week (0 - 7, 1L - 7L, where 0 or 7 represents Sunday)  
        
        ### **Handling One-Time and Recurring Reminders**  
        1. If the reminder is **one-time**, generate a **specific execution time**:
          - Convert the given time into UTC.  
          - Construct a **repeat pattern** that runs at the specified date-time.  
        
        2. If the reminder is **recurring**, apply the **'*/X' interval notation**.
        
        3. Ensure the final pattern follows **UTC time** for accurate scheduling.""")]
    maxIterations: Annotated[int, Field(
        description="""- If the user wants a one-time reminder, set this value to '1'.  
        - If the user wants the reminder to repeat indefinitely, set this to '-1' (or use a predefined maximum limit).  
        Otherwise, specify the number of times it needs to be repeated based on the user's requirement.""")]
    cooldownPeriodInSeconds: Annotated[int, Field(
        description="Get the difference in seconds between two iterations.")
    ]


def get_current_time(config: RunnableConfig):
    """Returns the current UTC time as an ISO 8601 formatted string."""
    return datetime.now(timezone.utc).isoformat()


def get_reminders(config: RunnableConfig):
    """Fetch all reminders for the user.
        Examples:
        - get my reminders
        - what will I be notified about today?"""
    writer = get_stream_writer()
    writer({logs_key: f" Getting your list of reminders."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = reminder_pb2.GetRemindersRequest(userId=user_id)
        response = stub.getReminders(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def add_reminder(data: ReminderSchema, config: RunnableConfig):
    """Create a new reminder for the user.
        Examples:
        - remind me to buy groceries tomorrow at 10 am
        - set a reminder to call mom every Sunday at 3 pm
        - i need to water the plants every 2 days at 8 am
        - notify me to take a break in 3 hours"""

    writer = get_stream_writer()
    writer({logs_key: f"Got it. You'll be reminded to {data.title}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = reminder_pb2.AddReminderRequest(
            **data.model_dump(),
            userId=user_id,
            trackerId=str(uuid4())
        )
        response = stub.addReminder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def delete_reminder(id: Annotated[str, "ID of the reminder to delete."], config: RunnableConfig):
    """Delete an reminder.
        Examples:
        - delete my reminder to call mom
        - remove the reminder to water the plants
        - cancel my grocery reminder """

    writer = get_stream_writer()
    writer({logs_key: f"Deleting the reminder you mentioned."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = reminder_pb2.DeleteReminderRequest(
            id=id, userId=user_id, trackerId=str(uuid4()))
        response = stub.deleteReminder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


reminder_agent = create_react_agent(
    model,
    tools=[get_reminders, delete_reminder, add_reminder, get_current_time],
    name="reminder_agent",
    prompt="""You are a reminder manager. 
            Reminders are time-based triggers to .
            Use tools to fetch, create or delete reminders for users.
            Use the get_current_time tool to get current time reference while new creating reminders.
            Respond concisely based on the tool outputs, without making assumptions""",
)
