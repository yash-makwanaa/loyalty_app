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


class PerpToSpotSchema(BaseModel):
    amount: Annotated[float, Field(
        description="""
        Amount of USDC to transfer. 
        """
    )]


def perp_to_spot(data: PerpToSpotSchema, config: RunnableConfig):
    """Transfer USDC from perp to spot account .
        Examples:
        - transfer 10 usd from perp to spot. 
          {
            "amount": 10
          }      
    """

    writer = get_stream_writer()
    writer({logs_key: f"transfering usdc from perp to spot."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.TransferPerpToSpotRequest(
            user_id=user_id, **data.model_dump())
        response = stub.transferPerpToSpot(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
