import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def open_spot_order_action(params: hyperliquid_pb2.OpenSpotOrderRequest):
    try:
        result = open_spot_order(
            user_id=params.user_id,
            buy_token=params.buy_token,
            is_buy=params.is_buy,
            limit_price=params.limit_price,
            size=params.size
        )
        return LLMResponse[hyperliquid_pb2.Order, hyperliquid_pb2.OpenSpotOrderRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error in open spot order: {error_mssg}")
        return LLMResponse[hyperliquid_pb2.Order, hyperliquid_pb2.OpenSpotOrderRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def open_spot_order(user_id: str, buy_token: str, is_buy: bool, size: float, limit_price: float):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM'
        )
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.open_spot_order(buy_token=buy_token,
                                     is_buy=is_buy,
                                     size=size,
                                     limit_price=limit_price,)
    return result
