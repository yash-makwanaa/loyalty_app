import grpc
from typing import Annotated
from pydantic import BaseModel, Field, field_validator

from app.agents.web3.grpc_build.coin_gecko import coin_gecko_pb2_grpc, coin_gecko_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = coin_gecko_pb2_grpc.CoinGeckoStub(channel)


class TokenPriceSchema(BaseModel):
    tokenTicker: Annotated[str, Field(
        description="The token ticker of the currency to get price for (e.g. SOL, USDC)."
    )]

    @field_validator("tokenTicker")
    def to_uppercase(cls, value):
        if value:
            return value.upper()
        return value


def get_token_price(data: TokenPriceSchema, config: RunnableConfig):
    """Get the price of a specific crypto currency.
        Examples:
        - get price for SOL
        - show me the price for USDC
        - what is the price of ETH?
        - current value of JUP?"""

    writer = get_stream_writer()
    writer({logs_key: f"Getting the price of {data.tokenTicker}."})
    token = config["metadata"]["token"]

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = coin_gecko_pb2.GetTokenPriceRequest(
            **data.model_dump())
        response = stub.getTokenPrice(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
