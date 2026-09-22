import logging
from grpc_server.utils import LLMResponse
from hyper_liquid.models import UserWallet
from services.exchange import HyperliquidDex
from grpc_server.build import hyperliquid_pb2

logger = logging.getLogger("perps_app")


def transfer_perp_to_spot_action(params: hyperliquid_pb2.TransferPerpToSpotRequest):
    try:
        result = transfer_perp_to_spot(
            user_id=params.user_id,
            amount=params.amount
        )
        return LLMResponse[str, hyperliquid_pb2.TransferPerpToSpotRequest](
            success=True,
            result=result,
            args=params
        )

    except Exception as error:
        error_mssg = str(error)
        logger.info(f"Error transfer from perp to spot: {error_mssg}")
        return LLMResponse[str, hyperliquid_pb2.TransferPerpToSpotRequest](
            success=False,
            error=error_mssg,
            args=params
        )


def transfer_perp_to_spot(user_id: str, amount: float):
    try:
        user_wallet = UserWallet.objects.get(
            user_id=user_id, wallet_type='EVM')
    except UserWallet.DoesNotExist:
        raise Exception("User wallet not found")
    service = HyperliquidDex(user_wallet)
    result = service.perp_to_spot(amount=amount)
    return str(result)
