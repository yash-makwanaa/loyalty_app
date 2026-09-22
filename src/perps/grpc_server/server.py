from concurrent import futures
import logging
import grpc
from .build import hyperliquid_pb2_grpc
from .executors import HyperliquidDexService
from .auth import AuthInterceptor
logger = logging.getLogger("perps_app")


def serve():

    address = '0.0.0.0'
    port = 8021

    server = grpc.server(
        futures.ThreadPoolExecutor(max_workers=1),
        interceptors=[AuthInterceptor()],
    )

    hyperliquid_pb2_grpc.add_HyperliquidDexServicer_to_server(
        HyperliquidDexService(),
        server
    )

    server.add_insecure_port(f"{address}:{port}")

    server.start()

    logger.info(f"gRPC server is running on {address}:{port}")
    return server
