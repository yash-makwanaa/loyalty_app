from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class CreateAlertRequest(_message.Message):
    __slots__ = ("userId", "tokenTicker", "alertType", "targetPrice", "currentPrice", "action", "intent")
    USERID_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    ALERTTYPE_FIELD_NUMBER: _ClassVar[int]
    TARGETPRICE_FIELD_NUMBER: _ClassVar[int]
    CURRENTPRICE_FIELD_NUMBER: _ClassVar[int]
    ACTION_FIELD_NUMBER: _ClassVar[int]
    INTENT_FIELD_NUMBER: _ClassVar[int]
    userId: str
    tokenTicker: str
    alertType: str
    targetPrice: float
    currentPrice: float
    action: str
    intent: str
    def __init__(self, userId: _Optional[str] = ..., tokenTicker: _Optional[str] = ..., alertType: _Optional[str] = ..., targetPrice: _Optional[float] = ..., currentPrice: _Optional[float] = ..., action: _Optional[str] = ..., intent: _Optional[str] = ...) -> None: ...

class CreateAlertResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: CreateAlertRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[CreateAlertRequest, _Mapping]] = ...) -> None: ...
