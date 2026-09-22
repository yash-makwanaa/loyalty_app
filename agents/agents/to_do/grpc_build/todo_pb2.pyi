from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetToDosRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class AddToDoRequest(_message.Message):
    __slots__ = ("name", "items", "userId")
    NAME_FIELD_NUMBER: _ClassVar[int]
    ITEMS_FIELD_NUMBER: _ClassVar[int]
    USERID_FIELD_NUMBER: _ClassVar[int]
    name: str
    items: _containers.RepeatedScalarFieldContainer[str]
    userId: str
    def __init__(self, name: _Optional[str] = ..., items: _Optional[_Iterable[str]] = ..., userId: _Optional[str] = ...) -> None: ...

class MarkTodoRequest(_message.Message):
    __slots__ = ("id",)
    ID_FIELD_NUMBER: _ClassVar[int]
    id: str
    def __init__(self, id: _Optional[str] = ...) -> None: ...

class AddToDoResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: str
    args: AddToDoRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[str] = ..., args: _Optional[_Union[AddToDoRequest, _Mapping]] = ...) -> None: ...

class GetToDosResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[ToDoList]
    args: GetToDosRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[ToDoList, _Mapping]]] = ..., args: _Optional[_Union[GetToDosRequest, _Mapping]] = ...) -> None: ...

class ToDoItem(_message.Message):
    __slots__ = ("id", "name", "parentId", "userId", "checked")
    ID_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    PARENTID_FIELD_NUMBER: _ClassVar[int]
    USERID_FIELD_NUMBER: _ClassVar[int]
    CHECKED_FIELD_NUMBER: _ClassVar[int]
    id: str
    name: str
    parentId: str
    userId: str
    checked: bool
    def __init__(self, id: _Optional[str] = ..., name: _Optional[str] = ..., parentId: _Optional[str] = ..., userId: _Optional[str] = ..., checked: bool = ...) -> None: ...

class ToDoList(_message.Message):
    __slots__ = ("id", "listName", "items")
    ID_FIELD_NUMBER: _ClassVar[int]
    LISTNAME_FIELD_NUMBER: _ClassVar[int]
    ITEMS_FIELD_NUMBER: _ClassVar[int]
    id: str
    listName: str
    items: _containers.RepeatedCompositeFieldContainer[ToDoItem]
    def __init__(self, id: _Optional[str] = ..., listName: _Optional[str] = ..., items: _Optional[_Iterable[_Union[ToDoItem, _Mapping]]] = ...) -> None: ...

class MarkTodoResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: ToDoItem
    args: MarkTodoRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[ToDoItem, _Mapping]] = ..., args: _Optional[_Union[MarkTodoRequest, _Mapping]] = ...) -> None: ...
