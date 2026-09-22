import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def get_order_status_action(params: hyperliquid_pb2.GetOrderStatusRequest):
    try:
        result = get_order_status(
            user_id=params.user_id,
            order_id=params.order_id
        )
        return LLMResponse[hyperliquid_pb2.OrderStatus, hyperliquid_pb2.GetOrderStatusRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error fetching order status: {error_mssg}")
        return LLMResponse[hyperliquid_pb2.OrderStatus, hyperliquid_pb2.GetOrderStatusRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def get_order_status(user_id: str, order_id: int):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM')
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.order_status(order_id=order_id)
    return result
