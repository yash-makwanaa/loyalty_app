from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class SwapTokensRequest(_message.Message):
    __slots__ = ("userId", "buyTokenTicker", "amount", "sellTokenTicker", "buyTokenAddress", "sellTokenAddress")
    USERID_FIELD_NUMBER: _ClassVar[int]
    BUYTOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    BUYTOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    userId: str
    buyTokenTicker: str
    amount: float
    sellTokenTicker: str
    buyTokenAddress: str
    sellTokenAddress: str
    def __init__(self, userId: _Optional[str] = ..., buyTokenTicker: _Optional[str] = ..., amount: _Optional[float] = ..., sellTokenTicker: _Optional[str] = ..., buyTokenAddress: _Optional[str] = ..., sellTokenAddress: _Optional[str] = ...) -> None: ...

class SwapTokensResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: TransactionDetails
    args: SwapTokensRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[TransactionDetails, _Mapping]] = ..., args: _Optional[_Union[SwapTokensRequest, _Mapping]] = ...) -> None: ...

class TransactionDetails(_message.Message):
    __slots__ = ("transactionId", "sellToken", "buyToken", "amount", "sellTokenLogo", "buyTokenLogo")
    TRANSACTIONID_FIELD_NUMBER: _ClassVar[int]
    SELLTOKEN_FIELD_NUMBER: _ClassVar[int]
    BUYTOKEN_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    SELLTOKENLOGO_FIELD_NUMBER: _ClassVar[int]
    BUYTOKENLOGO_FIELD_NUMBER: _ClassVar[int]
    transactionId: str
    sellToken: str
    buyToken: str
    amount: float
    sellTokenLogo: str
    buyTokenLogo: str
    def __init__(self, transactionId: _Optional[str] = ..., sellToken: _Optional[str] = ..., buyToken: _Optional[str] = ..., amount: _Optional[float] = ..., sellTokenLogo: _Optional[str] = ..., buyTokenLogo: _Optional[str] = ...) -> None: ...

class TransferRequest(_message.Message):
    __slots__ = ("userId", "amount", "recipientAddress", "tokenTicker", "tokenAddress")
    USERID_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    RECIPIENTADDRESS_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    userId: str
    amount: float
    recipientAddress: str
    tokenTicker: str
    tokenAddress: str
    def __init__(self, userId: _Optional[str] = ..., amount: _Optional[float] = ..., recipientAddress: _Optional[str] = ..., tokenTicker: _Optional[str] = ..., tokenAddress: _Optional[str] = ...) -> None: ...

class TransferResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: TransferDetails
    args: TransferRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[TransferDetails, _Mapping]] = ..., args: _Optional[_Union[TransferRequest, _Mapping]] = ...) -> None: ...

class TransferDetails(_message.Message):
    __slots__ = ("transactionId", "amount", "tokenLogo", "token")
    TRANSACTIONID_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    TOKENLOGO_FIELD_NUMBER: _ClassVar[int]
    TOKEN_FIELD_NUMBER: _ClassVar[int]
    transactionId: str
    amount: float
    tokenLogo: str
    token: str
    def __init__(self, transactionId: _Optional[str] = ..., amount: _Optional[float] = ..., tokenLogo: _Optional[str] = ..., token: _Optional[str] = ...) -> None: ...
