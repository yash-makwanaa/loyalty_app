from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetWalletInfoRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class GetWalletInfoResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: WalletInfo
    args: GetWalletInfoRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[WalletInfo, _Mapping]] = ..., args: _Optional[_Union[GetWalletInfoRequest, _Mapping]] = ...) -> None: ...

class WalletInfo(_message.Message):
    __slots__ = ("publicAddress", "createdAt")
    PUBLICADDRESS_FIELD_NUMBER: _ClassVar[int]
    CREATEDAT_FIELD_NUMBER: _ClassVar[int]
    publicAddress: str
    createdAt: str
    def __init__(self, publicAddress: _Optional[str] = ..., createdAt: _Optional[str] = ...) -> None: ...
