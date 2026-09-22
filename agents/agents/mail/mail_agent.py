import grpc

from typing import Annotated
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key
from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field

from app.agents.mail.grpc_build import mail_pb2, mail_pb2_grpc
from app.utils import channel, model

stub = mail_pb2_grpc.MailStub(channel)


class SendMailSchema(BaseModel):
    to: Annotated[str, Field(description="The recipient's email.")]
    subject: Annotated[str, Field(
        description="The email subject to send. If user havent provided any subject, automatically create it based on the body."
    )]
    body: Annotated[str, Field(
        description="The email body to send."
    )]


class SaveDraftMailSchema(BaseModel):
    to: Annotated[str | None, Field(description="The recipient's email.")]
    subject: Annotated[str | None, Field(
        description="The email subject to send. If user havent provided any subject, automatically create it based on the body.")]
    body: Annotated[str, Field(description="The email body to send.")]


class ReplyToMailSchema(BaseModel):
    to: Annotated[str, Field(description="The recipient's email.")]
    subject: Annotated[str, Field(
        description="The email subject to send. If user havent provided any subject, automatically create it based on the body.")]
    body: Annotated[str, Field(description="The email body to send.")]


def send_mail(data: SendMailSchema, config: RunnableConfig):
    """Send an email on behalf of the user."""
    writer = get_stream_writer()
    writer({logs_key: f"Sending your email to {data.to} with subject {data.subject}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = mail_pb2.SendMailRequest(**data.model_dump(), userId=user_id)
        response = stub.sendMail(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def summarize_mails(config: RunnableConfig):
    """Summarize todays's emails for the customer."""
    writer = get_stream_writer()
    writer({logs_key: f"Summarizing your recent emails."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = mail_pb2.SummarizeMailsRequest(
            userId=user_id,
        )
        response = stub.summarizeMails(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def save_draft_mail(data: SaveDraftMailSchema, config: RunnableConfig):
    """Save draft of an email for the customer."""
    writer = get_stream_writer()
    writer({logs_key: f"Saving your mail as draft to {data.to} with subject “{data.subject}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = mail_pb2.SaveDraftMailRequest(
            **data.model_dump(), userId=user_id)
        response = stub.saveDraftMail(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def reply_to_mail(data: ReplyToMailSchema, config: RunnableConfig):
    """reply to the latest email for the customer."""
    writer = get_stream_writer()
    writer({logs_key: f"Replying to {data.to} about “{data.subject}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = mail_pb2.ReplyToMailRequest(
            **data.model_dump(), userId=user_id)
        response = stub.replyToMail(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def mark_star(config: RunnableConfig):
    """Mark the latest email star for the customer."""
    writer = get_stream_writer()
    writer({logs_key: f"Starring your latest email."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = mail_pb2.MarkStarRequest(userId=user_id)
        response = stub.markStar(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


mail_agent = create_react_agent(
    model,
    tools=[send_mail, summarize_mails, mark_star,
           reply_to_mail, save_draft_mail],
    name="mail_agent",
    prompt="You are a mails manager. Use tools to summarize, create,  mark star, reply and save mails for users.",
)
