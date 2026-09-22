from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetTokenPriceRequest(_message.Message):
    __slots__ = ("tokenTicker",)
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    tokenTicker: str
    def __init__(self, tokenTicker: _Optional[str] = ...) -> None: ...

class GetTokenPriceResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: TokenPrice
    args: GetTokenPriceRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[TokenPrice, _Mapping]] = ..., args: _Optional[_Union[GetTokenPriceRequest, _Mapping]] = ...) -> None: ...

class TokenPrice(_message.Message):
    __slots__ = ("tokenTicker", "price", "valueIn")
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    VALUEIN_FIELD_NUMBER: _ClassVar[int]
    tokenTicker: str
    price: float
    valueIn: str
    def __init__(self, tokenTicker: _Optional[str] = ..., price: _Optional[float] = ..., valueIn: _Optional[str] = ...) -> None: ...
