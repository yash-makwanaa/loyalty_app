import grpc
from app.agents.hyperliquid.grpc_build import hyperliquid_pb2_grpc, hyperliquid_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = hyperliquid_pb2_grpc.HyperliquidDexStub(channel)


def get_open_orders(config: RunnableConfig):
    """Retrieve the user's open order for spot and perps.
        Examples:
        - get my open orders for perps 
        - get my open orders for spots 
        """

    writer = get_stream_writer()
    writer({logs_key: f"Getting your open orders."})

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = hyperliquid_pb2.GetOpenOrdersRequest(
            user_id=user_id)
        response = stub.getOpenOrders(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
