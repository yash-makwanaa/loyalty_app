from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class DailyInsightRequest(_message.Message):
    __slots__ = ()
    def __init__(self) -> None: ...

class DailyInsightResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: DailyInsightRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[DailyInsightRequest, _Mapping]] = ...) -> None: ...
