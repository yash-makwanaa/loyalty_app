import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def get_user_portfolio_action(params: hyperliquid_pb2.GetUserPortfolioRequest):
    try:
        result = get_user_portfolio(
            user_id=params.user_id
        )
        return LLMResponse[hyperliquid_pb2.Portfolio, hyperliquid_pb2.GetUserPortfolioRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error fetching user portfolio: {error_mssg}")
        return LLMResponse[hyperliquid_pb2.Portfolio, hyperliquid_pb2.GetUserPortfolioRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def get_user_portfolio(user_id: str):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM')
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.assets()
    return result
