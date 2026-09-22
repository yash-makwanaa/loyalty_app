from typing import Annotated
import grpc

from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig


from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key
from app.agents.alert.grpc_build import alert_pb2, alert_pb2_grpc
from app.utils import channel, model
from app.agents.web3.tools.coin_gecko import get_token_price
from google.protobuf.json_format import MessageToJson

stub = alert_pb2_grpc.AlertStub(channel)


class AlertSchema(BaseModel):
    alertType: Annotated[str, Field(
        description="The type of the alert. Choose from 'drop' or 'rise'")]
    tokenTicker: Annotated[str, Field(
        description="The token ticker of the currency for target price."
    )]
    action: Annotated[str, Field(
        description="The action to perform mentioned by user when the alert is triggered."
    )]
    intent: Annotated[str, Field(
        description="The intent of the alert. Choose from 'notify' or 'action' where notify is used when just need to notify user and action when have to perform some action."
    )]
    currentPrice: Annotated[float, Field(
        description="""The current price of the targetToken. Always fetch the latest price. If the user provides a value, compare it for accuracy and return the correct price."""
    )]
    targetPrice: Annotated[float, Field(
        description="The target price of the alert.")]


def create_alert(data: AlertSchema, config: RunnableConfig):
    """Create a new alert for user which will trigger an action when the price of the token reaches the target price.
        Examples:
        - notify me when SOL drops to 20
        - Buy USDC for 0.01 sol me when it rises to 1.5
        - let me know when ETH drops to 1000"""
    writer = get_stream_writer()
    writer({logs_key: f"Setting up a price alert for {data.tokenTicker} at {data.targetPrice}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = alert_pb2.CreateAlertRequest(
            **data.model_dump(),
            userId=user_id,
        )
        response = stub.createAlert(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


alert_agent = create_react_agent(
    model,
    tools=[create_alert, get_token_price],
    name="alert_agent",
    prompt="""You are a alert manager.
                Alerts are price-based triggers.
                Use tools to create alerts for users.
                Please provide answers based on the tool responses.""",
)
