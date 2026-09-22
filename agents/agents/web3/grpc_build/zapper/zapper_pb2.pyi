from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetUserPortfolioRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class GetUserPortfolioResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: UserPortfolio
    args: GetUserPortfolioRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[UserPortfolio, _Mapping]] = ..., args: _Optional[_Union[GetUserPortfolioRequest, _Mapping]] = ...) -> None: ...

class UserPortfolio(_message.Message):
    __slots__ = ("totalUSD", "tokens")
    TOTALUSD_FIELD_NUMBER: _ClassVar[int]
    TOKENS_FIELD_NUMBER: _ClassVar[int]
    totalUSD: float
    tokens: _containers.RepeatedCompositeFieldContainer[TokenInfo]
    def __init__(self, totalUSD: _Optional[float] = ..., tokens: _Optional[_Iterable[_Union[TokenInfo, _Mapping]]] = ...) -> None: ...

class TokenInfo(_message.Message):
    __slots__ = ("address", "balance", "chainId", "name", "symbol", "priceUSD", "valueUSD", "logo", "account", "network")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    BALANCE_FIELD_NUMBER: _ClassVar[int]
    CHAINID_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    PRICEUSD_FIELD_NUMBER: _ClassVar[int]
    VALUEUSD_FIELD_NUMBER: _ClassVar[int]
    LOGO_FIELD_NUMBER: _ClassVar[int]
    ACCOUNT_FIELD_NUMBER: _ClassVar[int]
    NETWORK_FIELD_NUMBER: _ClassVar[int]
    address: str
    balance: float
    chainId: str
    name: str
    symbol: str
    priceUSD: float
    valueUSD: float
    logo: str
    account: str
    network: Network
    def __init__(self, address: _Optional[str] = ..., balance: _Optional[float] = ..., chainId: _Optional[str] = ..., name: _Optional[str] = ..., symbol: _Optional[str] = ..., priceUSD: _Optional[float] = ..., valueUSD: _Optional[float] = ..., logo: _Optional[str] = ..., account: _Optional[str] = ..., network: _Optional[_Union[Network, _Mapping]] = ...) -> None: ...

class Network(_message.Message):
    __slots__ = ("name", "chainId")
    NAME_FIELD_NUMBER: _ClassVar[int]
    CHAINID_FIELD_NUMBER: _ClassVar[int]
    name: str
    chainId: float
    def __init__(self, name: _Optional[str] = ..., chainId: _Optional[float] = ...) -> None: ...
