from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetRemindersRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class AddReminderRequest(_message.Message):
    __slots__ = ("userId", "trackerId", "title", "content", "repeatPattern", "maxIterations", "scheduleDateTime", "cooldownPeriodInSeconds", "intent")
    USERID_FIELD_NUMBER: _ClassVar[int]
    TRACKERID_FIELD_NUMBER: _ClassVar[int]
    TITLE_FIELD_NUMBER: _ClassVar[int]
    CONTENT_FIELD_NUMBER: _ClassVar[int]
    REPEATPATTERN_FIELD_NUMBER: _ClassVar[int]
    MAXITERATIONS_FIELD_NUMBER: _ClassVar[int]
    SCHEDULEDATETIME_FIELD_NUMBER: _ClassVar[int]
    COOLDOWNPERIODINSECONDS_FIELD_NUMBER: _ClassVar[int]
    INTENT_FIELD_NUMBER: _ClassVar[int]
    userId: str
    trackerId: str
    title: str
    content: str
    repeatPattern: str
    maxIterations: int
    scheduleDateTime: str
    cooldownPeriodInSeconds: int
    intent: str
    def __init__(self, userId: _Optional[str] = ..., trackerId: _Optional[str] = ..., title: _Optional[str] = ..., content: _Optional[str] = ..., repeatPattern: _Optional[str] = ..., maxIterations: _Optional[int] = ..., scheduleDateTime: _Optional[str] = ..., cooldownPeriodInSeconds: _Optional[int] = ..., intent: _Optional[str] = ...) -> None: ...

class DeleteReminderRequest(_message.Message):
    __slots__ = ("id", "userId", "trackerId")
    ID_FIELD_NUMBER: _ClassVar[int]
    USERID_FIELD_NUMBER: _ClassVar[int]
    TRACKERID_FIELD_NUMBER: _ClassVar[int]
    id: str
    userId: str
    trackerId: str
    def __init__(self, id: _Optional[str] = ..., userId: _Optional[str] = ..., trackerId: _Optional[str] = ...) -> None: ...

class GetRemindersResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[ReminderObj]
    args: GetRemindersRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[ReminderObj, _Mapping]]] = ..., args: _Optional[_Union[GetRemindersRequest, _Mapping]] = ...) -> None: ...

class ReminderObj(_message.Message):
    __slots__ = ("id", "userId", "todoId", "scheduleDateTime", "content", "todoName")
    ID_FIELD_NUMBER: _ClassVar[int]
    USERID_FIELD_NUMBER: _ClassVar[int]
    TODOID_FIELD_NUMBER: _ClassVar[int]
    SCHEDULEDATETIME_FIELD_NUMBER: _ClassVar[int]
    CONTENT_FIELD_NUMBER: _ClassVar[int]
    TODONAME_FIELD_NUMBER: _ClassVar[int]
    id: str
    userId: str
    todoId: str
    scheduleDateTime: str
    content: str
    todoName: str
    def __init__(self, id: _Optional[str] = ..., userId: _Optional[str] = ..., todoId: _Optional[str] = ..., scheduleDateTime: _Optional[str] = ..., content: _Optional[str] = ..., todoName: _Optional[str] = ...) -> None: ...

class AddReminderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: AddReminderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[AddReminderRequest, _Mapping]] = ...) -> None: ...

class DeleteReminderResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: DeleteReminderRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[DeleteReminderRequest, _Mapping]] = ...) -> None: ...
