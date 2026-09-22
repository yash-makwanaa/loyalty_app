from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from collections.abc import Iterable as _Iterable, Mapping as _Mapping
from typing import ClassVar as _ClassVar, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class PlaceMarketOrderRequest(_message.Message):
    __slots__ = ("userId", "tokenId", "isBuy", "amount")
    USERID_FIELD_NUMBER: _ClassVar[int]
    TOKENID_FIELD_NUMBER: _ClassVar[int]
    ISBUY_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    userId: str
    tokenId: str
    isBuy: bool
    amount: float
    def __init__(self, userId: _Optional[str] = ..., tokenId: _Optional[str] = ..., isBuy: bool = ..., amount: _Optional[float] = ...) -> None: ...

class PlaceMarketOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Order
    args: PlaceMarketOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Order, _Mapping]] = ..., args: _Optional[_Union[PlaceMarketOrderRequest, _Mapping]] = ...) -> None: ...

class PlaceLimitOrderRequest(_message.Message):
    __slots__ = ("userId", "tokenId", "isBuy", "size", "price")
    USERID_FIELD_NUMBER: _ClassVar[int]
    TOKENID_FIELD_NUMBER: _ClassVar[int]
    ISBUY_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    userId: str
    tokenId: str
    isBuy: bool
    size: float
    price: float
    def __init__(self, userId: _Optional[str] = ..., tokenId: _Optional[str] = ..., isBuy: bool = ..., size: _Optional[float] = ..., price: _Optional[float] = ...) -> None: ...

class PlaceLimitOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Order
    args: PlaceLimitOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Order, _Mapping]] = ..., args: _Optional[_Union[PlaceLimitOrderRequest, _Mapping]] = ...) -> None: ...

class Order(_message.Message):
    __slots__ = ("orderId", "takingAmount", "makingAmount", "status", "transactionsHashes")
    ORDERID_FIELD_NUMBER: _ClassVar[int]
    TAKINGAMOUNT_FIELD_NUMBER: _ClassVar[int]
    MAKINGAMOUNT_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    TRANSACTIONSHASHES_FIELD_NUMBER: _ClassVar[int]
    orderId: str
    takingAmount: str
    makingAmount: str
    status: str
    transactionsHashes: _containers.RepeatedScalarFieldContainer[str]
    def __init__(self, orderId: _Optional[str] = ..., takingAmount: _Optional[str] = ..., makingAmount: _Optional[str] = ..., status: _Optional[str] = ..., transactionsHashes: _Optional[_Iterable[str]] = ...) -> None: ...

class CancelOrderRequest(_message.Message):
    __slots__ = ("userId", "orderId")
    USERID_FIELD_NUMBER: _ClassVar[int]
    ORDERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    orderId: str
    def __init__(self, userId: _Optional[str] = ..., orderId: _Optional[str] = ...) -> None: ...

class CancelOrderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: CancelOrderData
    args: CancelOrderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[CancelOrderData, _Mapping]] = ..., args: _Optional[_Union[CancelOrderRequest, _Mapping]] = ...) -> None: ...

class CancelOrderData(_message.Message):
    __slots__ = ("not_canceled", "canceled")
    class NotCanceledEntry(_message.Message):
        __slots__ = ("key", "value")
        KEY_FIELD_NUMBER: _ClassVar[int]
        VALUE_FIELD_NUMBER: _ClassVar[int]
        key: str
        value: str
        def __init__(self, key: _Optional[str] = ..., value: _Optional[str] = ...) -> None: ...
    NOT_CANCELED_FIELD_NUMBER: _ClassVar[int]
    CANCELED_FIELD_NUMBER: _ClassVar[int]
    not_canceled: _containers.ScalarMap[str, str]
    canceled: _containers.RepeatedScalarFieldContainer[str]
    def __init__(self, not_canceled: _Optional[_Mapping[str, str]] = ..., canceled: _Optional[_Iterable[str]] = ...) -> None: ...

class GetOrderStatusRequest(_message.Message):
    __slots__ = ("userId", "orderId")
    USERID_FIELD_NUMBER: _ClassVar[int]
    ORDERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    orderId: str
    def __init__(self, userId: _Optional[str] = ..., orderId: _Optional[str] = ...) -> None: ...

class GetOrderStatusResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: OrderStatusData
    args: GetOrderStatusRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[OrderStatusData, _Mapping]] = ..., args: _Optional[_Union[GetOrderStatusRequest, _Mapping]] = ...) -> None: ...

class OrderStatusData(_message.Message):
    __slots__ = ("id", "status", "owner", "maker_address", "market", "asset_id", "side", "original_size", "size_matched", "price", "outcome", "expiration", "order_type", "associate_trades", "created_at")
    ID_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    OWNER_FIELD_NUMBER: _ClassVar[int]
    MAKER_ADDRESS_FIELD_NUMBER: _ClassVar[int]
    MARKET_FIELD_NUMBER: _ClassVar[int]
    ASSET_ID_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    ORIGINAL_SIZE_FIELD_NUMBER: _ClassVar[int]
    SIZE_MATCHED_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    OUTCOME_FIELD_NUMBER: _ClassVar[int]
    EXPIRATION_FIELD_NUMBER: _ClassVar[int]
    ORDER_TYPE_FIELD_NUMBER: _ClassVar[int]
    ASSOCIATE_TRADES_FIELD_NUMBER: _ClassVar[int]
    CREATED_AT_FIELD_NUMBER: _ClassVar[int]
    id: str
    status: str
    owner: str
    maker_address: str
    market: str
    asset_id: str
    side: str
    original_size: str
    size_matched: str
    price: str
    outcome: str
    expiration: str
    order_type: str
    associate_trades: _containers.RepeatedScalarFieldContainer[str]
    created_at: float
    def __init__(self, id: _Optional[str] = ..., status: _Optional[str] = ..., owner: _Optional[str] = ..., maker_address: _Optional[str] = ..., market: _Optional[str] = ..., asset_id: _Optional[str] = ..., side: _Optional[str] = ..., original_size: _Optional[str] = ..., size_matched: _Optional[str] = ..., price: _Optional[str] = ..., outcome: _Optional[str] = ..., expiration: _Optional[str] = ..., order_type: _Optional[str] = ..., associate_trades: _Optional[_Iterable[str]] = ..., created_at: _Optional[float] = ...) -> None: ...

class GetOrderBookRequest(_message.Message):
    __slots__ = ("userId", "tokenId")
    USERID_FIELD_NUMBER: _ClassVar[int]
    TOKENID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    tokenId: str
    def __init__(self, userId: _Optional[str] = ..., tokenId: _Optional[str] = ...) -> None: ...

class GetOrderBookResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: OrderBookSnapshot
    args: GetOrderBookRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[OrderBookSnapshot, _Mapping]] = ..., args: _Optional[_Union[GetOrderBookRequest, _Mapping]] = ...) -> None: ...

class PriceLevel(_message.Message):
    __slots__ = ("price", "size")
    PRICE_FIELD_NUMBER: _ClassVar[int]
    SIZE_FIELD_NUMBER: _ClassVar[int]
    price: str
    size: str
    def __init__(self, price: _Optional[str] = ..., size: _Optional[str] = ...) -> None: ...

class OrderBookSnapshot(_message.Message):
    __slots__ = ("market", "asset_id", "timestamp", "hash", "bids", "asks", "min_order_size", "tick_size", "neg_risk")
    MARKET_FIELD_NUMBER: _ClassVar[int]
    ASSET_ID_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_FIELD_NUMBER: _ClassVar[int]
    HASH_FIELD_NUMBER: _ClassVar[int]
    BIDS_FIELD_NUMBER: _ClassVar[int]
    ASKS_FIELD_NUMBER: _ClassVar[int]
    MIN_ORDER_SIZE_FIELD_NUMBER: _ClassVar[int]
    TICK_SIZE_FIELD_NUMBER: _ClassVar[int]
    NEG_RISK_FIELD_NUMBER: _ClassVar[int]
    market: str
    asset_id: str
    timestamp: str
    hash: str
    bids: _containers.RepeatedCompositeFieldContainer[PriceLevel]
    asks: _containers.RepeatedCompositeFieldContainer[PriceLevel]
    min_order_size: str
    tick_size: str
    neg_risk: bool
    def __init__(self, market: _Optional[str] = ..., asset_id: _Optional[str] = ..., timestamp: _Optional[str] = ..., hash: _Optional[str] = ..., bids: _Optional[_Iterable[_Union[PriceLevel, _Mapping]]] = ..., asks: _Optional[_Iterable[_Union[PriceLevel, _Mapping]]] = ..., min_order_size: _Optional[str] = ..., tick_size: _Optional[str] = ..., neg_risk: bool = ...) -> None: ...

class GetOpenOrdersRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class GetOpenOrdersResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[OpenOrder]
    args: GetOpenOrdersRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[OpenOrder, _Mapping]]] = ..., args: _Optional[_Union[GetOpenOrdersRequest, _Mapping]] = ...) -> None: ...

class OpenOrder(_message.Message):
    __slots__ = ("id", "status", "owner", "maker_address", "market", "asset_id", "side", "original_size", "size_matched", "price", "associate_trades", "outcome", "created_at", "expiration", "order_type")
    ID_FIELD_NUMBER: _ClassVar[int]
    STATUS_FIELD_NUMBER: _ClassVar[int]
    OWNER_FIELD_NUMBER: _ClassVar[int]
    MAKER_ADDRESS_FIELD_NUMBER: _ClassVar[int]
    MARKET_FIELD_NUMBER: _ClassVar[int]
    ASSET_ID_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    ORIGINAL_SIZE_FIELD_NUMBER: _ClassVar[int]
    SIZE_MATCHED_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    ASSOCIATE_TRADES_FIELD_NUMBER: _ClassVar[int]
    OUTCOME_FIELD_NUMBER: _ClassVar[int]
    CREATED_AT_FIELD_NUMBER: _ClassVar[int]
    EXPIRATION_FIELD_NUMBER: _ClassVar[int]
    ORDER_TYPE_FIELD_NUMBER: _ClassVar[int]
    id: str
    status: str
    owner: str
    maker_address: str
    market: str
    asset_id: str
    side: str
    original_size: str
    size_matched: str
    price: str
    associate_trades: _containers.RepeatedScalarFieldContainer[str]
    outcome: str
    created_at: int
    expiration: str
    order_type: str
    def __init__(self, id: _Optional[str] = ..., status: _Optional[str] = ..., owner: _Optional[str] = ..., maker_address: _Optional[str] = ..., market: _Optional[str] = ..., asset_id: _Optional[str] = ..., side: _Optional[str] = ..., original_size: _Optional[str] = ..., size_matched: _Optional[str] = ..., price: _Optional[str] = ..., associate_trades: _Optional[_Iterable[str]] = ..., outcome: _Optional[str] = ..., created_at: _Optional[int] = ..., expiration: _Optional[str] = ..., order_type: _Optional[str] = ...) -> None: ...
