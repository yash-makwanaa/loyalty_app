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


class SpotToPerpSchema(BaseModel):
    amount: Annotated[float, Field(
        description="""
        Amount of USDC to transfer. 
        """
    )]


def spot_to_perp(data: SpotToPerpSchema, config: RunnableConfig):
    """Transfer USDC from spot to perp account .
        Examples:
        - transfer 10 usd from spot to perp. 
          {
            "amount": 10
          }      
    """

    writer = get_stream_writer()
    writer({logs_key: f"transfering usdc from spot to perp."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.TransferSpotToPerpRequest(
            user_id=user_id, **data.model_dump())
        response = stub.transferSpotToPerp(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
