from shared.errors import BadRequestError
from hyperliquid.exchange import Exchange
from hyperliquid.info import Info
from hyperliquid.utils import constants
from eth_account import Account
import requests
from hyper_liquid.models import UserWallet
from django.utils import timezone
from datetime import timedelta


class HyperliquidDex:
    def __init__(self, user_wallet: UserWallet):
        self.user_wallet = user_wallet
        # Fix WebSocket connection issues by disabling WebSocket
        self.info = Info(constants.MAINNET_API_URL, skip_ws=True)
        self.validate_wallet()

    @staticmethod
    def generate_wallet(private_key: str):
        base_url = constants.MAINNET_API_URL
        main_wallet = Account.from_key(private_key)
        exchange = Exchange(main_wallet, base_url)
        result, hyperliquid_wallet = exchange.approve_agent("persist")
        if result["status"] != "ok":
            raise Exception(result['response'])
        return hyperliquid_wallet

    def validate_wallet(self):
        if not self.user_wallet.hl_wallet_private_key or self.user_wallet.hl_wallet_created_at <= timezone.now() - timedelta(days=30):
            wallet = self.generate_wallet(self.user_wallet.private_key)
            updated_wallet, created = UserWallet.objects.update_or_create(
                id=self.user_wallet.id,
                defaults={
                    "hl_wallet_private_key": wallet,
                    "hl_wallet_created_at": timezone.now()
                }
            )
            self.user_wallet = updated_wallet

        wallet = Account.from_key(self.user_wallet.hl_wallet_private_key)
        self.exchange = Exchange(
            wallet=wallet,
            account_address=self.user_wallet.public_address
        )

    def cancel_order(self, buy_token: str, order_id: int):
        cancel_result = self.exchange.cancel(name=buy_token, oid=order_id)
        if cancel_result.get("status") == "ok":
            return str("success")
        else:
            raise BadRequestError(
                cancel_result["response"]["data"]["statuses"][0]["error"])

    def open_order(self, buy_token: str, is_buy: bool, size: float, limit_price: float):
        order_type = {"limit": {"tif": "Gtc"}}
        order_result = self.exchange.order(
            name=buy_token,
            is_buy=is_buy,
            sz=size,
            limit_px=limit_price,
            order_type=order_type
        )

        if order_result.get("status") != "ok":
            raise BadRequestError("Unexpected response: " + str(order_result))

        status = order_result["response"]["data"]["statuses"][0]

        if "filled" in status:
            f = status["filled"]
            return {
                "order_id": f["oid"],
                "status": "filled",
                "size": f["totalSz"],
                "avg_filled_price": f["avgPx"],
            }

        elif "resting" in status:
            r = status["resting"]
            return {
                "order_id": r["oid"],
                "status": "resting",
            }

        elif "error" in status:
            raise BadRequestError(status["error"])

        else:
            raise BadRequestError(
                "Unknown order cancel response: " + str(status))

    def open_spot_order(self, buy_token: str, is_buy: bool, size: float, limit_price: float):
        return self.open_order(
            buy_token=buy_token,
            is_buy=is_buy,
            size=size,
            limit_price=limit_price
        )

    def open_perps_order(self, buy_token: str, is_buy: bool, size: float, limit_price: float, leverage: int):
        self.exchange.update_leverage(leverage=leverage, name=buy_token)
        return self.open_order(
            buy_token=buy_token,
            is_buy=is_buy,
            size=size,
            limit_price=limit_price)

    def order_status(self, order_id: int):
        result = self.info.query_order_by_oid(
            user=self.user_wallet.public_address, oid=order_id)

        if result.get("status") == "order":
            order_data = result["order"]
            order_info = order_data["order"]

            return {
                "order_id": order_info["oid"],
                "coin": order_info["coin"],
                "side": "buy" if order_info["side"] == "B" else "sell",
                "price": order_info["limitPx"],
                "size": order_info["sz"],
                "original_size": order_info["origSz"],
                "type": order_info["orderType"],
                "reduce_only": order_info["reduceOnly"],
                "status": order_data["status"],
                "timestamp": order_data["statusTimestamp"],
            }

        elif result.get("status") == "unknownOid":
            raise BadRequestError(f"Order with id {order_id} not found")

        else:
            raise BadRequestError(f"Unexpected response: {result}")

    def assets(self):
        spots_result = self.info.spot_user_state(
            address=self.user_wallet.public_address)
        spots = []
        for b in spots_result.get("balances", []):
            spots.append({
                "coin": b["coin"],
                "total": float(b["total"]),
                "hold": float(b["hold"]),
                "entry_notional": float(b.get("entryNtl", 0.0))
            })
        perps_result = self.info.user_state(
            address=self.user_wallet.public_address)
        positions = []
        for ap in perps_result.get("assetPositions", []):
            pos = ap["position"]
            positions.append({
                "coin": pos["coin"],
                "side": "Long" if float(pos["szi"]) > 0 else "Short",
                "size": float(pos["szi"]),
                "entry_price": float(pos["entryPx"]),
                "position_value": float(pos["positionValue"]),
                "leverage": f'{pos["leverage"]["value"]}x {pos["leverage"]["type"]}',
                "liquidation_price": float(pos["liquidationPx"]),
                "margin_used": float(pos["marginUsed"]),
                "unrealized_pnl": float(pos["unrealizedPnl"]),
                "return_on_equity": round(float(pos["returnOnEquity"])),
                "cumulative_funding": float(pos["cumFunding"]["allTime"]),
            })
        perps_data = {
            "positions": positions,
            "marginSummary": perps_result['marginSummary']
        }
        return {"spots": spots, "perps": perps_data}

    def spot_to_perp(self, amount: float):
        result = self.exchange.usd_class_transfer(amount=amount, to_perp=True)
        if (result['status'] != "ok"):
            raise Exception(result['response'])
        return result['response']

    def perp_to_spot(self, amount: float):
        result = self.exchange.usd_class_transfer(amount=amount, to_perp=False)
        if (result['status'] != "ok"):
            raise Exception(result['response'])
        return result['response']

    def get_open_orders(self):
        open_orders = []
        result = self.info.open_orders(address=self.user_wallet.public_address)
        for order in result:
            open_orders.append({
                "order_id": order["oid"],
                "coin": order["coin"],
                "side": "Buy" if order["side"] == "B" else "Sell",
                "size": float(order["sz"]),
                "limit_price": float(order["limitPx"]),
                "timestamp": order["timestamp"]
            })
        return open_orders

    def get_order_history(self):
        orders = []
        payload = {
            "type": "historicalOrders",
            "user": self.user_wallet.public_address,
        }

        response = requests.post(
            f"{constants.MAINNET_API_URL}/info", json=payload)
        response.raise_for_status()
        results = response.json()
        for result in results:
            order = result["order"]
            orders.append({
                "order_id": order["oid"],
                "coin": order["coin"],
                "side": "Buy" if order["side"] == "B" else "Sell",
                "size": float(order["sz"]),
                "limit_price": float(order["limitPx"]),
                "order_type": order["orderType"],
                "trigger_condition": order["triggerCondition"],
                "trigger_price": float(order["triggerPx"]),
                "status": result["status"],
                "timestamp": order["timestamp"]
            })
        return orders

    def close_position(self, token: str):
        order_result = self.exchange.market_close(coin=token)
        if order_result.get("status") != "ok":
            raise BadRequestError("Unexpected response: " + str(order_result))

        status = order_result["response"]["data"]["statuses"][0]

        if "filled" in status:
            f = status["filled"]
            return {
                "order_id": f["oid"],
                "status": "filled",
                "size": f["totalSz"],
                "avg_filled_price": f["avgPx"],
            }

        elif "resting" in status:
            r = status["resting"]
            return {
                "order_id": r["oid"],
                "status": "resting",
            }

        elif "error" in status:
            raise BadRequestError(status["error"])

        else:
            raise BadRequestError(
                "Unknown order cancel response: " + str(status))
