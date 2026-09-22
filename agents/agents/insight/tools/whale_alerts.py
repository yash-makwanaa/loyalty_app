from typing import Annotated
from langchain_core.runnables import RunnableConfig
import grpc

from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from pydantic import BaseModel, Field
from app.utils import channel
from app.agents.insight.grpc_build.whale_alerts import whale_alert_pb2_grpc, whale_alert_pb2
from app.ux_mode import logs_key

stub = whale_alert_pb2_grpc.WhaleAlertStub(channel)


class GetWhaleAlertsSchema(BaseModel):
    chain: Annotated[str | None, Field(
        default=None,
        description="""
        Filter response list on the basis of blockchain network.
        Example :
        solana, base, polygon, ethereum, bsc, arbitrum 
        """
    )]
    offset: Annotated[int, Field(
        default=0,
        description="""
        Offset for the response list
        Defaults to 0.
        """
    )]
    limit: Annotated[int, Field(
        default=10,
        description="""
        Max number of results in a single response.
        Defaults to 10.
        """
    )]
    amount: Annotated[float, Field(
        default=0,
        description="Minimum amount to filter the response list."
    )]


def get_whale_alerts(data: GetWhaleAlertsSchema, config: RunnableConfig):
    """Retrieve latest whale transactions .
        Examples:
        - latest whale transaction
       ** - whats up with whales? **
        - show me latest whale purchases
        """

    writer = get_stream_writer()
    writer({logs_key: f"Getting latest whale alerts."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = whale_alert_pb2.GetWhaleAlertsRequest(**data.model_dump())
        response = stub.getWhaleAlerts(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
