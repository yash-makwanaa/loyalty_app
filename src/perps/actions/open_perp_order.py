import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def open_perp_order_action(params: hyperliquid_pb2.OpenPerpOrderRequest):
    try:
        result = open_perp_order(
            user_id=params.user_id,
            buy_token=params.buy_token,
            is_buy=params.is_buy,
            limit_price=params.limit_price,
            size=params.size,
            leverage=params.leverage
        )
        return LLMResponse[hyperliquid_pb2.Order, hyperliquid_pb2.OpenPerpOrderRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error in open perp order: {error_mssg}")
        return LLMResponse[hyperliquid_pb2.Order, hyperliquid_pb2.OpenPerpOrderRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def open_perp_order(user_id: str, buy_token: str, is_buy: bool, size: float, limit_price: float, leverage: int):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM'
        )
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.open_perps_order(
        buy_token=buy_token,
        is_buy=is_buy,
        size=size,
        limit_price=limit_price,
        leverage=leverage
    )
    return result
