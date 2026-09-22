import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def get_open_orders_action(params: hyperliquid_pb2.GetOpenOrdersRequest):
    try:
        result = get_open_orders(
            user_id=params.user_id
        )
        return LLMResponse[list[hyperliquid_pb2.OpenOrders], hyperliquid_pb2.GetOpenOrdersRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error fetching open orders: {error_mssg}")
        return LLMResponse[list[hyperliquid_pb2.OpenOrders], hyperliquid_pb2.GetOpenOrdersRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def get_open_orders(user_id: str):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM'
        )
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.get_open_orders()
    return result
