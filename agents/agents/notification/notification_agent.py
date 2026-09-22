import grpc

from typing import Annotated
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

from langgraph.prebuilt import create_react_agent
from pydantic import Field

from app.agents.notification.grpc_build import notification_pb2_grpc, notification_pb2
from app.utils import channel, model

stub = notification_pb2_grpc.NotificationStub(channel)


def send_notifications(
    title: Annotated[str, Field(description="The title of the notification")],
    message: Annotated[str, Field(description="The message content of the notification")],
    topic: Annotated[str, Field(description="The topic to which the notification is sent")],
    config: RunnableConfig
):
    """Use this function to send a notification to a specific topic."""
    writer = get_stream_writer()
    writer({logs_key: f"Sending your notification now."})
    token = config["metadata"]["token"]

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = notification_pb2.SendNotificationRequest(
            title=title,
            message=message,
            topic=topic,
        )
        response = stub.SendNotification(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


notification_agent = create_react_agent(
    model,
    tools=[send_notifications],
    name="notification_agent",
    prompt="You are a notification sender. Use provided tools to send notifications to users based on topics.",
)
