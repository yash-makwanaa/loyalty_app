import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def cancel_order_action(params: hyperliquid_pb2.CancelOrderRequest):
    try:
        result = cancel_order(
            user_id=params.user_id,
            order_id=params.order_id,
            buy_token=params.buy_token
        )
        return LLMResponse[str, hyperliquid_pb2.CancelOrderRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error cancelling order: {error_mssg}")
        return LLMResponse[hyperliquid_pb2.OrderStatus, hyperliquid_pb2.GetOrderStatusRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def cancel_order(user_id: str, order_id: int, buy_token: str):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM'
        )
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.cancel_order(buy_token=buy_token, order_id=order_id)
    return result
