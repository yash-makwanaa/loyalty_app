import grpc
from typing import Annotated
from pydantic import Field

from app.agents.web3.grpc_build.rugcheck import rugcheck_pb2_grpc, rugcheck_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = rugcheck_pb2_grpc.RugCheckStub(channel)


def get_token_report(token_address: Annotated[str, Field(description='The token contract address of the crypto currency to get report for.')], config: RunnableConfig):
    """Get the report summary for a specific crypto currency.
        Examples:
        - get report for HJXh1XULVe2Mdp6mTKd5K7of1uFqBTbmcWzvBv6cpump
        - show me the report for HYFDwieKWth1kzKbtLFMtgMVwukyvyWNYFxyQDcWpump
        - How risky is FasH397CeZLNYWkd3wWK9vrmjd1z93n3b59DssRXpump? 
        - how reliable is atrARuARaEw5Sez7dTRqeT8rhtE8j5QR1WkdYsipump?"""

    writer = get_stream_writer()
    writer({logs_key: f"Generating a token report."}) 
    token = config["metadata"]["token"]

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = rugcheck_pb2.GetTokenReportRequest(
            tokenAddress=token_address)
        response = stub.getTokenReport(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
