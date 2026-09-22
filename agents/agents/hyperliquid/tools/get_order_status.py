from typing import Annotated
import grpc
from pydantic import BaseModel, Field
from app.agents.hyperliquid.grpc_build import hyperliquid_pb2_grpc, hyperliquid_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = hyperliquid_pb2_grpc.HyperliquidDexStub(channel)


class OrderStatusSchema(BaseModel):
    order_id: Annotated[str, Field(
        description="""
        The order_id of of the order to cancel.
        """
    )]


def get_order_status(data: OrderStatusSchema, config: RunnableConfig):
    """Retrieve the user's order status for spot and perps.
        Examples:
        - whats the status with my order 139722493705?  
        """

    writer = get_stream_writer()
    writer({logs_key: f"Getting order deatils."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.GetOrderStatusRequest(
            user_id=user_id, **data.model_dump())
        response = stub.getOrderStatus(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
