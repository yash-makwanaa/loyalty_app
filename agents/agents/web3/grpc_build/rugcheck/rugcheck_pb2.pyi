from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetTokenReportRequest(_message.Message):
    __slots__ = ("tokenAddress",)
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    tokenAddress: str
    def __init__(self, tokenAddress: _Optional[str] = ...) -> None: ...

class GetTokenReportResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: Report
    args: GetTokenReportRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[Report, _Mapping]] = ..., args: _Optional[_Union[GetTokenReportRequest, _Mapping]] = ...) -> None: ...

class Report(_message.Message):
    __slots__ = ("mint", "tokenProgram", "tokenType", "risks", "score", "score_normalised")
    MINT_FIELD_NUMBER: _ClassVar[int]
    TOKENPROGRAM_FIELD_NUMBER: _ClassVar[int]
    TOKENTYPE_FIELD_NUMBER: _ClassVar[int]
    RISKS_FIELD_NUMBER: _ClassVar[int]
    SCORE_FIELD_NUMBER: _ClassVar[int]
    SCORE_NORMALISED_FIELD_NUMBER: _ClassVar[int]
    mint: str
    tokenProgram: str
    tokenType: str
    risks: _containers.RepeatedCompositeFieldContainer[Risk]
    score: int
    score_normalised: int
    def __init__(self, mint: _Optional[str] = ..., tokenProgram: _Optional[str] = ..., tokenType: _Optional[str] = ..., risks: _Optional[_Iterable[_Union[Risk, _Mapping]]] = ..., score: _Optional[int] = ..., score_normalised: _Optional[int] = ...) -> None: ...

class Risk(_message.Message):
    __slots__ = ("name", "value", "description", "score", "level")
    NAME_FIELD_NUMBER: _ClassVar[int]
    VALUE_FIELD_NUMBER: _ClassVar[int]
    DESCRIPTION_FIELD_NUMBER: _ClassVar[int]
    SCORE_FIELD_NUMBER: _ClassVar[int]
    LEVEL_FIELD_NUMBER: _ClassVar[int]
    name: str
    value: str
    description: str
    score: int
    level: str
    def __init__(self, name: _Optional[str] = ..., value: _Optional[str] = ..., description: _Optional[str] = ..., score: _Optional[int] = ..., level: _Optional[str] = ...) -> None: ...
