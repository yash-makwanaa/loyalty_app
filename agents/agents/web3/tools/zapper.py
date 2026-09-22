import grpc

from langchain_core.runnables import RunnableConfig
from app.agents.web3.grpc_build.zapper import zapper_pb2_grpc, zapper_pb2
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = zapper_pb2_grpc.ZapperStub(channel)

def get_wallet_balance(config: RunnableConfig):
    """Retrieve the user's crypto wallet balance.Add commentMore actions
        Examples:
        - get my wallet balance
        - how much do I have in my wallet?
        - show me my portfolio
        - what tokens do i own?"""

    writer = get_stream_writer()
    writer({logs_key: f"Checking your wallet balance."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = zapper_pb2.GetUserPortfolioRequest(
            userId=user_id)
        response = stub.getUserPortfolio(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}