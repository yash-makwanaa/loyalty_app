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


class OpenPerpOrderSchema(BaseModel):
    buy_token: Annotated[str, Field(
        description="""
        The name of the perp to open the order for. 
        Examples:
         - 'OP', 'PURR'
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
        The size of the perp to buy/sell. 
        """
    )]
    limit_price: Annotated[float, Field(
        description="""
        The limit price for the perp order. 
        """
    )]
    leverage: Annotated[int, Field(
        description="""
        The leverage of the order. 
        """
    )]


def open_perp_order(data: OpenPerpOrderSchema, config: RunnableConfig):
    """Place an perp order.
        Examples:
        - Buy 0.34 OP at 0.1 with 5x leverage
          - {
               "is_buy": true,
               "size": 0.34,
               "limit_price": 0.1,
               "buy_token": "OP",
               "leverage": 5
             }       
        """

    writer = get_stream_writer()
    writer({logs_key: f"Placing perp order."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.OpenPerpOrderRequest(
            user_id=user_id, **data.model_dump())
        response = stub.openPerpOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
