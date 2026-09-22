import time
from rest_framework.response import Response
from rest_framework.views import APIView
from hyperliquid.info import Info
from shared.errors import BadRequestError
from hyperliquid.utils import constants
from services.exchange import HyperliquidDex
from hyper_liquid.models import UserWallet
from .constants import INTERVAL_TO_MS
import logging

logger = logging.getLogger('perps_app')

info = Info(constants.MAINNET_API_URL, skip_ws=True)


class PerpsDataView(APIView):
    def get(self, request):
        offset = int(request.query_params.get('offset', 0))
        limit = int(request.query_params.get('limit', 10))

        start = offset
        end = offset + limit

        perp_meta_and_ctxs = info.meta_and_asset_ctxs()
        perp_meta = perp_meta_and_ctxs[0]["universe"]

        perp_meta_page = perp_meta[start:end]
        perp_ctx_page = perp_meta_and_ctxs[1][start:end]

        perps_data = []

        for asset_info, asset_ctx in zip(perp_meta_page, perp_ctx_page):
            asset_name = asset_info['name']
            mark_price = float(asset_ctx['markPx'])
            prev_day_px = float(asset_ctx.get('prevDayPx', mark_price))
            day_volume = float(asset_ctx.get('dayNtlVlm', 0))
            open_interest = float(asset_ctx.get('openInterest', 0))
            funding_rate = float(asset_ctx.get('funding', 0))
            if prev_day_px > 0:
                change_24h = (
                    (mark_price - prev_day_px) / prev_day_px) * 100
            else:
                change_24h = 0
            leverage = asset_info.get('maxLeverage', 25)
            perps_data.append({
                "name": F'{asset_name}/USDC',
                "ticker": asset_name,
                "price": round(mark_price, 4),
                "volume_24h": f"${day_volume:,.0f}",
                "change_24h": f"{change_24h:+.2f}%",
                "leverage": f"{leverage}x",
                "open_interest": open_interest,
                "funding_rate": funding_rate
            })
        return Response(perps_data, status=200)

    def post(self, request):
        stateless_user_object = request.user
        try:
            is_buy: bool = request.data['is_buy']
            size: float = request.data['size']
            limit_price: float = request.data['limit_price']
            buy_token = request.data['buy_token']
            leverage: int = request.data['leverage']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.open_perps_order(
            buy_token=buy_token,
            is_buy=is_buy,
            size=size,
            limit_price=limit_price,
            leverage=leverage
        )

        return Response(result, status=200)


class SpotDataView(APIView):
    def get(self, request):
        offset = int(request.query_params.get('offset', 0))
        limit = int(request.query_params.get('limit', 10))

        spot_meta_and_ctxs = info.spot_meta_and_asset_ctxs()
        spot_meta = spot_meta_and_ctxs[0]
        spot_asset_ctxs = spot_meta_and_ctxs[1][offset:limit]
        spot_data = []
        for i, asset_ctx in enumerate(spot_asset_ctxs):
            spot_info = spot_meta["universe"][i]
            spot_name = spot_info['name']
            mark_price = float(asset_ctx.get('markPx'))
            prev_day_px = float(asset_ctx.get('prevDayPx', mark_price))
            day_volume = float(asset_ctx.get('dayNtlVlm', 0))
            spot_name = spot_info['name']
            if prev_day_px > 0:
                change_24h = (
                    (mark_price - prev_day_px) / prev_day_px) * 100
            else:
                change_24h = 0
            spot_data.append({
                "name": spot_name,
                "display_name": f'{spot_meta["tokens"][spot_info["tokens"][0]]["name"]}/{spot_meta["tokens"][spot_info["tokens"][1]]["name"]}',
                "ticker": spot_meta["tokens"][spot_info["tokens"][0]]["name"],
                "price": round(mark_price, 6) if mark_price < 1 else round(mark_price, 2),
                "volume_24h": f"${day_volume:,.0f}",
                "change_24h": f"{change_24h:+.2f}%",
                "is_canonical": spot_info.get('isCanonical')
            })
        return Response(spot_data, status=200)

    def post(self, request):
        stateless_user_object = request.user
        try:
            is_buy: bool = request.data['is_buy']
            size: float = request.data['size']
            limit_price: float = request.data['limit_price']
            buy_token = request.data['buy_token']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.open_spot_order(
            buy_token=buy_token,
            is_buy=is_buy,
            size=size,
            limit_price=limit_price
        )

        return Response(result, status=200)


class ChartDataView(APIView):
    def post(self, request):
        try:
            name = request.data['name']
            interval = request.data['interval']  # '1m', '15m', '1h', '1d'
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")

        end_time = int(time.time() * 1000)
        start_time = end_time - (INTERVAL_TO_MS.get(interval)*30)
        candles = info.candles_snapshot(name, interval, start_time, end_time)
        return Response(candles, status=200)


class OrdersView(APIView):
    def get(self, request):
        stateless_user_object = request.user
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM'
            )
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.get_open_orders()

        return Response(result, status=200)


class OrdersHistory(APIView):
    def get(self, request):
        stateless_user_object = request.user
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM'
            )
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.get_order_history()

        return Response(result, status=200)


class OrderDetailView(APIView):
    def get(self, request, order_id):
        stateless_user_object = request.user
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.order_status(order_id=order_id)
        return Response(result, status=200)

    def post(self, request, order_id):
        stateless_user_object = request.user
        try:
            buy_token = request.data['buy_token']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.cancel_order(order_id=order_id, buy_token=buy_token)

        return Response(result, status=200)


class PorfolioView(APIView):
    def get(self, request):
        stateless_user_object = request.user
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.assets()

        return Response(result, status=200)


class SpotToPerpView(APIView):
    def post(self, request):
        stateless_user_object = request.user
        try:
            amount: float = request.data['amount']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.spot_to_perp(amount=amount)

        return Response(result, status=200)


class PerpToSpotView(APIView):
    def post(self, request):
        stateless_user_object = request.user
        try:
            amount: float = request.data['amount']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.perp_to_spot(amount=amount)

        return Response(result, status=200)


class ClosePositionView(APIView):
    def post(self, request):
        stateless_user_object = request.user
        try:
            token: str = request.data['token']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields {e}")
        try:
            user_wallet = UserWallet.objects.get(
                user_id=stateless_user_object.id, wallet_type='EVM')
        except UserWallet.DoesNotExist:
            raise BadRequestError("User wallet not found")
        service = HyperliquidDex(user_wallet)
        result = service.close_position(
            token=token
        )

        return Response(result, status=200)


class PingView(APIView):
    authentication_classes = ()

    def get(self, request):
        response = {
            "message": "ok"
        }
        return Response(response, status=200)
