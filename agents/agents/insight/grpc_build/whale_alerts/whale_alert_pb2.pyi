from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetWhaleAlertsRequest(_message.Message):
    __slots__ = ("offset", "limit", "chain", "amount")
    OFFSET_FIELD_NUMBER: _ClassVar[int]
    LIMIT_FIELD_NUMBER: _ClassVar[int]
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    offset: float
    limit: float
    chain: str
    amount: float
    def __init__(self, offset: _Optional[float] = ..., limit: _Optional[float] = ..., chain: _Optional[str] = ..., amount: _Optional[float] = ...) -> None: ...

class GetWhaleAlertsResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[WhaleTransaction]
    args: GetWhaleAlertsRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[WhaleTransaction, _Mapping]]] = ..., args: _Optional[_Union[GetWhaleAlertsRequest, _Mapping]] = ...) -> None: ...

class WhaleTransaction(_message.Message):
    __slots__ = ("id", "walletAddress", "walletLabel", "txHash", "txType", "chain", "timestamp", "fromToken", "toToken", "action", "createdAt")
    ID_FIELD_NUMBER: _ClassVar[int]
    WALLETADDRESS_FIELD_NUMBER: _ClassVar[int]
    WALLETLABEL_FIELD_NUMBER: _ClassVar[int]
    TXHASH_FIELD_NUMBER: _ClassVar[int]
    TXTYPE_FIELD_NUMBER: _ClassVar[int]
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_FIELD_NUMBER: _ClassVar[int]
    FROMTOKEN_FIELD_NUMBER: _ClassVar[int]
    TOTOKEN_FIELD_NUMBER: _ClassVar[int]
    ACTION_FIELD_NUMBER: _ClassVar[int]
    CREATEDAT_FIELD_NUMBER: _ClassVar[int]
    id: str
    walletAddress: str
    walletLabel: str
    txHash: str
    txType: str
    chain: str
    timestamp: float
    fromToken: Token
    toToken: Token
    action: str
    createdAt: str
    def __init__(self, id: _Optional[str] = ..., walletAddress: _Optional[str] = ..., walletLabel: _Optional[str] = ..., txHash: _Optional[str] = ..., txType: _Optional[str] = ..., chain: _Optional[str] = ..., timestamp: _Optional[float] = ..., fromToken: _Optional[_Union[Token, _Mapping]] = ..., toToken: _Optional[_Union[Token, _Mapping]] = ..., action: _Optional[str] = ..., createdAt: _Optional[str] = ...) -> None: ...

class Token(_message.Message):
    __slots__ = ("address", "name", "symbol", "logo", "amount", "amountUsd", "priceUsd")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    LOGO_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    AMOUNTUSD_FIELD_NUMBER: _ClassVar[int]
    PRICEUSD_FIELD_NUMBER: _ClassVar[int]
    address: str
    name: str
    symbol: str
    logo: str
    amount: float
    amountUsd: float
    priceUsd: float
    def __init__(self, address: _Optional[str] = ..., name: _Optional[str] = ..., symbol: _Optional[str] = ..., logo: _Optional[str] = ..., amount: _Optional[float] = ..., amountUsd: _Optional[float] = ..., priceUsd: _Optional[float] = ...) -> None: ...
