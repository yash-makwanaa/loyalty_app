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


class OpenSpotOrderSchema(BaseModel):
    buy_token: Annotated[str, Field(
        description="""
        The name of the spot to open the order for. 
        Examples:
         - '@1', 'PURR/USDC'
        """
    )]
    is_buy: Annotated[bool, Field(
        description="""
        The order type either it is a buy or sell order. 
        - If it is a buy order then set it True, if sell order then False.
        """
    )]
    size: Annotated[float, Field(
        description="""
        The size of the spot to buy/sell. 
        """
    )]
    limit_price: Annotated[float, Field(
        description="""
        The limit price for the spot order. 
        """
    )]


def open_spot_order(data: OpenSpotOrderSchema, config: RunnableConfig):
    """Place an spot order.
        Examples:
        - Buy 0.34 PURR/USDC at 0.1 USDC
          - {
               "is_buy": true,
               "size": 0.34,
               "limit_price": 0.1,
               "buy_token": "USDC",
             }       
        """

    writer = get_stream_writer()
    writer({logs_key: f"Placing spot order."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.OpenSpotOrderRequest(
            user_id=user_id, **data.model_dump())
        response = stub.openSpotOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
