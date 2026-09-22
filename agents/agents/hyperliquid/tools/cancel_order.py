import grpc
from typing import Annotated
from pydantic import BaseModel, Field

from app.agents.hyperliquid.grpc_build import hyperliquid_pb2_grpc, hyperliquid_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = hyperliquid_pb2_grpc.HyperliquidDexStub(channel)


class CancelOrderSchema(BaseModel):
    buy_token: Annotated[str | None, Field(
        default=None,
        description="""
        The name of the token being bought or sell.
        Examples: 'OP', 'BTC', 'PURR'
        """
    )]

    order_id: Annotated[str, Field(
        description="""
        The order_id of of the order to cancel.
        """
    )]


def cancel_order(data: CancelOrderSchema, config: RunnableConfig):
    """
    Cancel an spot or perp order.
    examples:
     - cancel my order 139722493705 for PURR
     - no more want to continue with the order 139722493705 for OP
    """

    writer = get_stream_writer()
    writer({logs_key: f"Cancelling order "})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.CancelOrderRequest(
            user_id=user_id, **data.model_dump())
        response = stub.cancelOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
