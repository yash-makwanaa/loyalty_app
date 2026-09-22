
from actions.get_order_history import get_order_history_action
from actions.open_perp_order import open_perp_order_action
from actions.open_spot_order import open_spot_order_action
from actions.get_order_status import get_order_status_action
from actions.cancel_order import cancel_order_action
from actions.get_user_portfolio import get_user_portfolio_action
from actions.get_open_orders import get_open_orders_action
from actions.perp_to_spot import transfer_perp_to_spot_action
from actions.spot_to_perp import transfer_spot_to_perp_action
from .build import hyperliquid_pb2, hyperliquid_pb2_grpc


class HyperliquidDexService(hyperliquid_pb2_grpc.HyperliquidDexServicer):
    def getOrderHistory(self, request: hyperliquid_pb2.GetOrderHistoryRequest, context):
        result = get_order_history_action(request)
        return hyperliquid_pb2.GetOrderHistoryResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def openSpotOrder(self, request: hyperliquid_pb2.OpenSpotOrderRequest, context):
        result = open_spot_order_action(request)
        return hyperliquid_pb2.OpenSpotOrderResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def openPerpOrder(self, request: hyperliquid_pb2.OpenPerpOrderRequest, context):
        result = open_perp_order_action(request)
        return hyperliquid_pb2.OpenPerpOrderResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def getOrderStatus(self, request: hyperliquid_pb2.GetOrderStatusRequest, context):
        result = get_order_status_action(request)
        return hyperliquid_pb2.GetOrderStatusResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def cancelOrder(self, request: hyperliquid_pb2.CancelOrderRequest, context):
        result = cancel_order_action(request)
        return hyperliquid_pb2.CancelOrderResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def getUserPortfolio(self, request: hyperliquid_pb2.GetUserPortfolioRequest, context):
        result = get_user_portfolio_action(request)
        return hyperliquid_pb2.GetUserPortfolioResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def getOpenOrders(self, request: hyperliquid_pb2.GetOpenOrdersRequest, context):
        result = get_open_orders_action(request)
        return hyperliquid_pb2.GetOpenOrdersResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def transferSpotToPerp(self, request: hyperliquid_pb2.TransferSpotToPerpRequest, context):
        result = transfer_spot_to_perp_action(request)
        return hyperliquid_pb2.TransferSpotToPerpResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )

    def transferPerpToSpot(self, request: hyperliquid_pb2.TransferPerpToSpotRequest, context):
        result = transfer_perp_to_spot_action(request)
        return hyperliquid_pb2.TransferPerpToSpotResponse(
            result=result.result,
            success=result.success,
            error=result.error,
            args=result.args
        )
