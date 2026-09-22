import logging
from django.core.management.base import BaseCommand
from grpc_server.server import serve

logger = logging.getLogger("perps_app")


class Command(BaseCommand):
    help = "Starts the grpc server"

    def handle(self, *args, **options):
        server = serve()
        try:
            server.wait_for_termination()
        except KeyboardInterrupt:
            logger.info("Shutting down gRPC server...")
        finally:
            server.stop(grace=5)  # let in-flight RPCs finish
            logger.info("gRPC server stopped")
