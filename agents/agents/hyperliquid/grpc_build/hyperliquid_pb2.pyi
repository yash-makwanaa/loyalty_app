from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from collections.abc import Iterable as _Iterable, Mapping as _Mapping
from typing import ClassVar as _ClassVar, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class OpenSpotOrderRequest(_message.Message):
    __slots__ = ("buy_token", "is_buy", "size", "limit_price", "user_id")
    BUY_TOKEN_FIELD_NUMBER: _ClassVar[int]
    IS_BUY_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    LIMIT_PRICE_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    buy_token: str
    is_buy: bool
    size: float
    limit_price: float
    user_id: str
    def __init__(self, buy_token: _Optional[str] = ..., is_buy: bool = ..., size: _Optional[float] = ..., limit_price: _Optional[float] = ..., user_id: _Optional[str] = ...) -> None: ...

class OpenSpotOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Order
    args: OpenSpotOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Order, _Mapping]] = ..., args: _Optional[_Union[OpenSpotOrderRequest, _Mapping]] = ...) -> None: ...

class Order(_message.Message):
    __slots__ = ("order_id", "status", "size", "avg_filled_price")
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    AVG_FILLED_PRICE_FIELD_NUMBER: _ClassVar[int]
    order_id: int
    status: str
    size: str
    avg_filled_price: str
    def __init__(self, order_id: _Optional[int] = ..., status: _Optional[str] = ..., size: _Optional[str] = ..., avg_filled_price: _Optional[str] = ...) -> None: ...

class OpenPerpOrderRequest(_message.Message):
    __slots__ = ("buy_token", "is_buy", "size", "limit_price", "leverage", "user_id")
    BUY_TOKEN_FIELD_NUMBER: _ClassVar[int]
    IS_BUY_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    LIMIT_PRICE_FIELD_NUMBER: _ClassVar[int]
    LEVERAGE_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    buy_token: str
    is_buy: bool
    size: float
    limit_price: float
    leverage: int
    user_id: str
    def __init__(self, buy_token: _Optional[str] = ..., is_buy: bool = ..., size: _Optional[float] = ..., limit_price: _Optional[float] = ..., leverage: _Optional[int] = ..., user_id: _Optional[str] = ...) -> None: ...

class OpenPerpOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Order
    args: OpenPerpOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Order, _Mapping]] = ..., args: _Optional[_Union[OpenPerpOrderRequest, _Mapping]] = ...) -> None: ...

class GetOrderStatusRequest(_message.Message):
    __slots__ = ("order_id", "user_id")
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    order_id: int
    user_id: str
    def __init__(self, order_id: _Optional[int] = ..., user_id: _Optional[str] = ...) -> None: ...

class GetOrderStatusResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: OrderStatus
    args: GetOrderStatusRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[OrderStatus, _Mapping]] = ..., args: _Optional[_Union[GetOrderStatusRequest, _Mapping]] = ...) -> None: ...

class OrderStatus(_message.Message):
    __slots__ = ("order_id", "coin", "side", "price", "size", "original_size", "type", "reduce_only", "status", "timestamp")
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    COIN_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    ORIGINAL_SIZE_FIELD_NUMBER: _ClassVar[int]
    TYPE_FIELD_NUMBER: _ClassVar[int]
    REDUCE_ONLY_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_FIELD_NUMBER: _ClassVar[int]
    order_id: int
    coin: str
    side: str
    price: str
    size: str
    original_size: str
    type: str
    reduce_only: bool
    status: str
    timestamp: int
    def __init__(self, order_id: _Optional[int] = ..., coin: _Optional[str] = ..., side: _Optional[str] = ..., price: _Optional[str] = ..., size: _Optional[str] = ..., original_size: _Optional[str] = ..., type: _Optional[str] = ..., reduce_only: bool = ..., status: _Optional[str] = ..., timestamp: _Optional[int] = ...) -> None: ...

class CancelOrderRequest(_message.Message):
    __slots__ = ("buy_token", "order_id", "user_id")
    BUY_TOKEN_FIELD_NUMBER: _ClassVar[int]
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    buy_token: str
    order_id: int
    user_id: str
    def __init__(self, buy_token: _Optional[str] = ..., order_id: _Optional[int] = ..., user_id: _Optional[str] = ...) -> None: ...

class CancelOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: CancelOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[CancelOrderRequest, _Mapping]] = ...) -> None: ...

class GetUserPortfolioRequest(_message.Message):
    __slots__ = ("user_id",)
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    user_id: str
    def __init__(self, user_id: _Optional[str] = ...) -> None: ...

class GetUserPortfolioResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Portfolio
    args: GetUserPortfolioRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Portfolio, _Mapping]] = ..., args: _Optional[_Union[GetUserPortfolioRequest, _Mapping]] = ...) -> None: ...

class Portfolio(_message.Message):
    __slots__ = ("spots", "perps")
    SPOTS_FIELD_NUMBER: _ClassVar[int]
    PERPS_FIELD_NUMBER: _ClassVar[int]
    spots: _containers.RepeatedCompositeFieldContainer[Spot]
    perps: PerpData
    def __init__(self, spots: _Optional[_Iterable[_Union[Spot, _Mapping]]] = ..., perps: _Optional[_Union[PerpData, _Mapping]] = ...) -> None: ...

class Spot(_message.Message):
    __slots__ = ("coin", "total", "hold", "entry_notional")
    COIN_FIELD_NUMBER: _ClassVar[int]
    TOTAL_FIELD_NUMBER: _ClassVar[int]
    HOLD_FIELD_NUMBER: _ClassVar[int]
    ENTRY_NOTIONAL_FIELD_NUMBER: _ClassVar[int]
    coin: str
    total: float
    hold: float
    entry_notional: float
    def __init__(self, coin: _Optional[str] = ..., total: _Optional[float] = ..., hold: _Optional[float] = ..., entry_notional: _Optional[float] = ...) -> None: ...

class MarginSummary(_message.Message):
    __slots__ = ("accountValue", "totalMarginUsed", "totalNtlPos", "totalRawUsd")
    ACCOUNTVALUE_FIELD_NUMBER: _ClassVar[int]
    TOTALMARGINUSED_FIELD_NUMBER: _ClassVar[int]
    TOTALNTLPOS_FIELD_NUMBER: _ClassVar[int]
    TOTALRAWUSD_FIELD_NUMBER: _ClassVar[int]
    accountValue: str
    totalMarginUsed: str
    totalNtlPos: str
    totalRawUsd: str
    def __init__(self, accountValue: _Optional[str] = ..., totalMarginUsed: _Optional[str] = ..., totalNtlPos: _Optional[str] = ..., totalRawUsd: _Optional[str] = ...) -> None: ...

class Position(_message.Message):
    __slots__ = ("coin", "side", "size", "entry_price", "position_value", "leverage", "liquidation_price", "margin_used", "unrealized_pnl", "return_on_equity", "cumulative_funding")
    COIN_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    ENTRY_PRICE_FIELD_NUMBER: _ClassVar[int]
    POSITION_VALUE_FIELD_NUMBER: _ClassVar[int]
    LEVERAGE_FIELD_NUMBER: _ClassVar[int]
    LIQUIDATION_PRICE_FIELD_NUMBER: _ClassVar[int]
    MARGIN_USED_FIELD_NUMBER: _ClassVar[int]
    UNREALIZED_PNL_FIELD_NUMBER: _ClassVar[int]
    RETURN_ON_EQUITY_FIELD_NUMBER: _ClassVar[int]
    CUMULATIVE_FUNDING_FIELD_NUMBER: _ClassVar[int]
    coin: str
    side: str
    size: float
    entry_price: float
    position_value: float
    leverage: str
    liquidation_price: float
    margin_used: float
    unrealized_pnl: float
    return_on_equity: float
    cumulative_funding: float
    def __init__(self, coin: _Optional[str] = ..., side: _Optional[str] = ..., size: _Optional[float] = ..., entry_price: _Optional[float] = ..., position_value: _Optional[float] = ..., leverage: _Optional[str] = ..., liquidation_price: _Optional[float] = ..., margin_used: _Optional[float] = ..., unrealized_pnl: _Optional[float] = ..., return_on_equity: _Optional[float] = ..., cumulative_funding: _Optional[float] = ...) -> None: ...

class PerpData(_message.Message):
    __slots__ = ("positions", "marginSummary")
    POSITIONS_FIELD_NUMBER: _ClassVar[int]
    MARGINSUMMARY_FIELD_NUMBER: _ClassVar[int]
    positions: _containers.RepeatedCompositeFieldContainer[Position]
    marginSummary: MarginSummary
    def __init__(self, positions: _Optional[_Iterable[_Union[Position, _Mapping]]] = ..., marginSummary: _Optional[_Union[MarginSummary, _Mapping]] = ...) -> None: ...

class GetOpenOrdersRequest(_message.Message):
    __slots__ = ("user_id",)
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    user_id: str
    def __init__(self, user_id: _Optional[str] = ...) -> None: ...

class OpenOrders(_message.Message):
    __slots__ = ("order_id", "coin", "side", "size", "limit_price", "timestamp")
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    COIN_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    LIMIT_PRICE_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_FIELD_NUMBER: _ClassVar[int]
    order_id: int
    coin: str
    side: str
    size: float
    limit_price: float
    timestamp: int
    def __init__(self, order_id: _Optional[int] = ..., coin: _Optional[str] = ..., side: _Optional[str] = ..., size: _Optional[float] = ..., limit_price: _Optional[float] = ..., timestamp: _Optional[int] = ...) -> None: ...

class GetOpenOrdersResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[OpenOrders]
    args: GetOpenOrdersRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[OpenOrders, _Mapping]]] = ..., args: _Optional[_Union[GetOpenOrdersRequest, _Mapping]] = ...) -> None: ...

class GetOrderHistoryRequest(_message.Message):
    __slots__ = ("user_id",)
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    user_id: str
    def __init__(self, user_id: _Optional[str] = ...) -> None: ...

class GetOrderHistoryResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[OrderHistory]
    args: GetOrderHistoryRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[OrderHistory, _Mapping]]] = ..., args: _Optional[_Union[GetOrderHistoryRequest, _Mapping]] = ...) -> None: ...

class OrderHistory(_message.Message):
    __slots__ = ("order_id", "coin", "side", "size", "limit_price", "order_type", "trigger_condition", "trigger_price", "status", "timestamp")
    ORDER_ID_FIELD_NUMBER: _ClassVar[int]
    COIN_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    LIMIT_PRICE_FIELD_NUMBER: _ClassVar[int]
    ORDER_TYPE_FIELD_NUMBER: _ClassVar[int]
    TRIGGER_CONDITION_FIELD_NUMBER: _ClassVar[int]
    TRIGGER_PRICE_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_FIELD_NUMBER: _ClassVar[int]
    order_id: int
    coin: str
    side: str
    size: float
    limit_price: float
    order_type: str
    trigger_condition: str
    trigger_price: float
    status: str
    timestamp: int
    def __init__(self, order_id: _Optional[int] = ..., coin: _Optional[str] = ..., side: _Optional[str] = ..., size: _Optional[float] = ..., limit_price: _Optional[float] = ..., order_type: _Optional[str] = ..., trigger_condition: _Optional[str] = ..., trigger_price: _Optional[float] = ..., status: _Optional[str] = ..., timestamp: _Optional[int] = ...) -> None: ...

class TransferSpotToPerpRequest(_message.Message):
    __slots__ = ("amount", "user_id")
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    amount: float
    user_id: str
    def __init__(self, amount: _Optional[float] = ..., user_id: _Optional[str] = ...) -> None: ...

class TransferSpotToPerpResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: TransferSpotToPerpRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[TransferSpotToPerpRequest, _Mapping]] = ...) -> None: ...

class TransferPerpToSpotRequest(_message.Message):
    __slots__ = ("amount", "user_id")
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    USER_ID_FIELD_NUMBER: _ClassVar[int]
    amount: float
    user_id: str
    def __init__(self, amount: _Optional[float] = ..., user_id: _Optional[str] = ...) -> None: ...

class TransferPerpToSpotResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: TransferPerpToSpotRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[TransferPerpToSpotRequest, _Mapping]] = ...) -> None: ...
