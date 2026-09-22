import grpc

from langchain_core.runnables import RunnableConfig
from app.agents.insight.grpc_build.daily_insight import insight_pb2, insight_pb2_grpc
from app.utils import channel
from google.protobuf.json_format import MessageToJson

stub = insight_pb2_grpc.InsightStub(channel)


def get_daily_insight(config: RunnableConfig):
    """Get daily news and whale alerts summary.
        Examples:
        - update on crypto market. """

    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = insight_pb2.DailyInsightRequest()
        response = stub.dailyInsight(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}