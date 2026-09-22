import grpc
from app.agents.hyperliquid.grpc_build import hyperliquid_pb2_grpc, hyperliquid_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = hyperliquid_pb2_grpc.HyperliquidDexStub(channel)


def get_order_history(config: RunnableConfig):
    """Retrieve the user's order history for spot and perps.
        Examples:
        - get my orders history for perps 
        - get my orders history for spots 
        """

    writer = get_stream_writer()
    writer({logs_key: f"Getting your order history."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.GetOrderHistoryRequest(
            user_id=user_id)
        response = stub.getOrderHistory(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
