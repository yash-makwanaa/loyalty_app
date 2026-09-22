import grpc
import jwt
import os
import logging
from django.conf import settings

logger = logging.getLogger(__name__)


class AuthInterceptor(grpc.ServerInterceptor):
    def intercept_service(self, continuation, handler_call_details):
        metadata = dict(handler_call_details.invocation_metadata)
        try:
            authorization = metadata.get("authorization")
            if not authorization:
                raise Exception("Authorization header missing")

            parts = authorization.split(" ")
            if len(parts) != 2 or parts[0].lower() != "bearer":
                raise Exception("Invalid authorization header format")

            token = parts[1]

            decoded = jwt.decode(
                token, settings.SECRET_KEY, algorithms=["HS256"])

            new_metadata = list(handler_call_details.invocation_metadata) + [
                ("user", str(decoded))
            ]
            new_details = handler_call_details._replace(
                invocation_metadata=new_metadata)

            return continuation(new_details)

        except Exception as e:
            logger.error(f"Auth failed: {e}")

            def unauthenticated_behavior(request, context):
                context.abort(grpc.StatusCode.UNAUTHENTICATED,
                              "Not Authorized")
            return grpc.unary_unary_rpc_method_handler(unauthenticated_behavior)
