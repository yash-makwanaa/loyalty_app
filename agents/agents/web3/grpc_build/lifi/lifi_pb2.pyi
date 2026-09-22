from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from collections.abc import Iterable as _Iterable, Mapping as _Mapping
from typing import ClassVar as _ClassVar, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class ExchangeTokensRequest(_message.Message):
    __slots__ = ("buyTokenTicker", "amount", "sellTokenTicker", "buyTokenAddress", "sellTokenAddress", "fromChain", "toChain", "userId", "walletType")
    BUYTOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    BUYTOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    FROMCHAIN_FIELD_NUMBER: _ClassVar[int]
    TOCHAIN_FIELD_NUMBER: _ClassVar[int]
    USERID_FIELD_NUMBER: _ClassVar[int]
    WALLETTYPE_FIELD_NUMBER: _ClassVar[int]
    buyTokenTicker: str
    amount: str
    sellTokenTicker: str
    buyTokenAddress: str
    sellTokenAddress: str
    fromChain: str
    toChain: str
    userId: str
    walletType: str
    def __init__(self, buyTokenTicker: _Optional[str] = ..., amount: _Optional[str] = ..., sellTokenTicker: _Optional[str] = ..., buyTokenAddress: _Optional[str] = ..., sellTokenAddress: _Optional[str] = ..., fromChain: _Optional[str] = ..., toChain: _Optional[str] = ..., userId: _Optional[str] = ..., walletType: _Optional[str] = ...) -> None: ...

class ExchangeTokensResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: ExchangeTransactionDetails
    args: ExchangeTokensRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[ExchangeTransactionDetails, _Mapping]] = ..., args: _Optional[_Union[ExchangeTokensRequest, _Mapping]] = ...) -> None: ...

class ExchangeTransactionDetails(_message.Message):
    __slots__ = ("transactionIds", "sellToken", "buyToken", "amount", "sellTokenLogo", "buyTokenLogo", "fromChain", "toChain")
    TRANSACTIONIDS_FIELD_NUMBER: _ClassVar[int]
    SELLTOKEN_FIELD_NUMBER: _ClassVar[int]
    BUYTOKEN_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENLOGO_FIELD_NUMBER: _ClassVar[int]
    BUYTOKENLOGO_FIELD_NUMBER: _ClassVar[int]
    FROMCHAIN_FIELD_NUMBER: _ClassVar[int]
    TOCHAIN_FIELD_NUMBER: _ClassVar[int]
    transactionIds: _containers.RepeatedScalarFieldContainer[str]
    sellToken: str
    buyToken: str
    amount: str
    sellTokenLogo: str
    buyTokenLogo: str
    fromChain: str
    toChain: str
    def __init__(self, transactionIds: _Optional[_Iterable[str]] = ..., sellToken: _Optional[str] = ..., buyToken: _Optional[str] = ..., amount: _Optional[str] = ..., sellTokenLogo: _Optional[str] = ..., buyTokenLogo: _Optional[str] = ..., fromChain: _Optional[str] = ..., toChain: _Optional[str] = ...) -> None: ...
