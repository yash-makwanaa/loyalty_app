import grpc

from app.agents.web3.grpc_build.wallet import wallet_pb2_grpc, wallet_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = wallet_pb2_grpc.WalletStub(channel)


def get_wallet_info(config: RunnableConfig):
    """Retrieve the user's crypto wallet address and associated details.
        Examples:
        - get my wallet info
       ** - whats my wallet address? **
        - show me my wallet details
        """

    writer = get_stream_writer()
    writer({logs_key: f"Getting your wallet details."})
    
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]
    
    try:
        request = wallet_pb2.GetWalletInfoRequest(
            userId=user_id)
        response = stub.getWalletInfo(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
