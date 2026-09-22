from google.protobuf.internal import containers as _containers
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class GetTokenOHLCVRequest(_message.Message):
    __slots__ = ("tokenTicker", "intervalType", "currency", "timeFrom", "timeTo", "chain", "tokenAddress")
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    INTERVALTYPE_FIELD_NUMBER: _ClassVar[int]
    CURRENCY_FIELD_NUMBER: _ClassVar[int]
    TIMEFROM_FIELD_NUMBER: _ClassVar[int]
    TIMETO_FIELD_NUMBER: _ClassVar[int]
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    tokenTicker: str
    intervalType: str
    currency: str
    timeFrom: float
    timeTo: float
    chain: str
    tokenAddress: str
    def __init__(self, tokenTicker: _Optional[str] = ..., intervalType: _Optional[str] = ..., currency: _Optional[str] = ..., timeFrom: _Optional[float] = ..., timeTo: _Optional[float] = ..., chain: _Optional[str] = ..., tokenAddress: _Optional[str] = ...) -> None: ...

class GetTokenOHLCVResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[TokenOHLCV]
    args: GetTokenOHLCVRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[TokenOHLCV, _Mapping]]] = ..., args: _Optional[_Union[GetTokenOHLCVRequest, _Mapping]] = ...) -> None: ...

class TokenOHLCV(_message.Message):
    __slots__ = ("address", "c", "h", "l", "o", "intervalType", "unixTime", "v", "currency")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    C_FIELD_NUMBER: _ClassVar[int]
    H_FIELD_NUMBER: _ClassVar[int]
    L_FIELD_NUMBER: _ClassVar[int]
    O_FIELD_NUMBER: _ClassVar[int]
    INTERVALTYPE_FIELD_NUMBER: _ClassVar[int]
    UNIXTIME_FIELD_NUMBER: _ClassVar[int]
    V_FIELD_NUMBER: _ClassVar[int]
    CURRENCY_FIELD_NUMBER: _ClassVar[int]
    address: str
    c: float
    h: float
    l: float
    o: float
    intervalType: str
    unixTime: float
    v: float
    currency: str
    def __init__(self, address: _Optional[str] = ..., c: _Optional[float] = ..., h: _Optional[float] = ..., l: _Optional[float] = ..., o: _Optional[float] = ..., intervalType: _Optional[str] = ..., unixTime: _Optional[float] = ..., v: _Optional[float] = ..., currency: _Optional[str] = ...) -> None: ...

class GetTrendingTokensRequest(_message.Message):
    __slots__ = ("sortBy", "sortType", "offset", "limit", "chain")
    SORTBY_FIELD_NUMBER: _ClassVar[int]
    SORTTYPE_FIELD_NUMBER: _ClassVar[int]
    OFFSET_FIELD_NUMBER: _ClassVar[int]
    LIMIT_FIELD_NUMBER: _ClassVar[int]
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    sortBy: str
    sortType: str
    offset: int
    limit: int
    chain: str
    def __init__(self, sortBy: _Optional[str] = ..., sortType: _Optional[str] = ..., offset: _Optional[int] = ..., limit: _Optional[int] = ..., chain: _Optional[str] = ...) -> None: ...

class GetTrendingTokensResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[TrendingToken]
    args: GetTrendingTokensRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[TrendingToken, _Mapping]]] = ..., args: _Optional[_Union[GetTrendingTokensRequest, _Mapping]] = ...) -> None: ...

class TrendingToken(_message.Message):
    __slots__ = ("address", "decimals", "liquidity", "name", "symbol", "volume24hUSD", "volume24hChangePercent", "fdv", "marketcap", "rank", "price", "price24hChangePercent", "logo")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    DECIMALS_FIELD_NUMBER: _ClassVar[int]
    LIQUIDITY_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    VOLUME24HUSD_FIELD_NUMBER: _ClassVar[int]
    VOLUME24HCHANGEPERCENT_FIELD_NUMBER: _ClassVar[int]
    FDV_FIELD_NUMBER: _ClassVar[int]
    MARKETCAP_FIELD_NUMBER: _ClassVar[int]
    RANK_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    PRICE24HCHANGEPERCENT_FIELD_NUMBER: _ClassVar[int]
    LOGO_FIELD_NUMBER: _ClassVar[int]
    address: str
    decimals: int
    liquidity: float
    name: str
    symbol: str
    volume24hUSD: float
    volume24hChangePercent: float
    fdv: float
    marketcap: float
    rank: float
    price: float
    price24hChangePercent: float
    logo: str
    def __init__(self, address: _Optional[str] = ..., decimals: _Optional[int] = ..., liquidity: _Optional[float] = ..., name: _Optional[str] = ..., symbol: _Optional[str] = ..., volume24hUSD: _Optional[float] = ..., volume24hChangePercent: _Optional[float] = ..., fdv: _Optional[float] = ..., marketcap: _Optional[float] = ..., rank: _Optional[float] = ..., price: _Optional[float] = ..., price24hChangePercent: _Optional[float] = ..., logo: _Optional[str] = ...) -> None: ...

class GetWalletBalanceRequest(_message.Message):
    __slots__ = ("userId",)
    USERID_FIELD_NUMBER: _ClassVar[int]
    userId: str
    def __init__(self, userId: _Optional[str] = ...) -> None: ...

class GetWalletBalanceResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: WalletBalance
    args: GetWalletBalanceRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[WalletBalance, _Mapping]] = ..., args: _Optional[_Union[GetWalletBalanceRequest, _Mapping]] = ...) -> None: ...

class WalletBalance(_message.Message):
    __slots__ = ("totalUsd", "items")
    TOTALUSD_FIELD_NUMBER: _ClassVar[int]
    ITEMS_FIELD_NUMBER: _ClassVar[int]
    totalUsd: float
    items: _containers.RepeatedCompositeFieldContainer[TokenBalanceInfo]
    def __init__(self, totalUsd: _Optional[float] = ..., items: _Optional[_Iterable[_Union[TokenBalanceInfo, _Mapping]]] = ...) -> None: ...

class TokenBalanceInfo(_message.Message):
    __slots__ = ("address", "balance", "chainId", "name", "symbol", "priceUsd", "valueUsd", "logo")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    BALANCE_FIELD_NUMBER: _ClassVar[int]
    CHAINID_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    PRICEUSD_FIELD_NUMBER: _ClassVar[int]
    VALUEUSD_FIELD_NUMBER: _ClassVar[int]
    LOGO_FIELD_NUMBER: _ClassVar[int]
    address: str
    balance: float
    chainId: str
    name: str
    symbol: str
    priceUsd: float
    valueUsd: float
    logo: str
    def __init__(self, address: _Optional[str] = ..., balance: _Optional[float] = ..., chainId: _Optional[str] = ..., name: _Optional[str] = ..., symbol: _Optional[str] = ..., priceUsd: _Optional[float] = ..., valueUsd: _Optional[float] = ..., logo: _Optional[str] = ...) -> None: ...

class GetTokenHoldersRequest(_message.Message):
    __slots__ = ("chain", "tokenAddress", "tokenTicker", "offset", "limit")
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    OFFSET_FIELD_NUMBER: _ClassVar[int]
    LIMIT_FIELD_NUMBER: _ClassVar[int]
    chain: str
    tokenAddress: str
    tokenTicker: str
    offset: float
    limit: float
    def __init__(self, chain: _Optional[str] = ..., tokenAddress: _Optional[str] = ..., tokenTicker: _Optional[str] = ..., offset: _Optional[float] = ..., limit: _Optional[float] = ...) -> None: ...

class GetTokenHoldersResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[TokenHolder]
    args: GetTokenHoldersRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[TokenHolder, _Mapping]]] = ..., args: _Optional[_Union[GetTokenHoldersRequest, _Mapping]] = ...) -> None: ...

class TokenHolder(_message.Message):
    __slots__ = ("owner", "amount")
    OWNER_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    owner: str
    amount: float
    def __init__(self, owner: _Optional[str] = ..., amount: _Optional[float] = ...) -> None: ...

class GetTokenInfoRequest(_message.Message):
    __slots__ = ("chain", "tokenAddress", "tokenTicker")
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    chain: str
    tokenAddress: str
    tokenTicker: str
    def __init__(self, chain: _Optional[str] = ..., tokenAddress: _Optional[str] = ..., tokenTicker: _Optional[str] = ...) -> None: ...

class GetTokenInfoResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: BirdeyeTokenInfo
    args: GetTokenInfoRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Union[BirdeyeTokenInfo, _Mapping]] = ..., args: _Optional[_Union[GetTokenInfoRequest, _Mapping]] = ...) -> None: ...

class BirdeyeTokenInfo(_message.Message):
    __slots__ = ("address", "decimals", "liquidity", "logo", "name", "symbol", "volume24hUSD", "volume24hChangePercent", "fdv", "marketcap", "price", "price24hChangePercent", "description", "twitter", "website", "telegram")
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    DECIMALS_FIELD_NUMBER: _ClassVar[int]
    LIQUIDITY_FIELD_NUMBER: _ClassVar[int]
    LOGO_FIELD_NUMBER: _ClassVar[int]
    NAME_FIELD_NUMBER: _ClassVar[int]
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    VOLUME24HUSD_FIELD_NUMBER: _ClassVar[int]
    VOLUME24HCHANGEPERCENT_FIELD_NUMBER: _ClassVar[int]
    FDV_FIELD_NUMBER: _ClassVar[int]
    MARKETCAP_FIELD_NUMBER: _ClassVar[int]
    PRICE_FIELD_NUMBER: _ClassVar[int]
    PRICE24HCHANGEPERCENT_FIELD_NUMBER: _ClassVar[int]
    DESCRIPTION_FIELD_NUMBER: _ClassVar[int]
    TWITTER_FIELD_NUMBER: _ClassVar[int]
    WEBSITE_FIELD_NUMBER: _ClassVar[int]
    TELEGRAM_FIELD_NUMBER: _ClassVar[int]
    address: str
    decimals: float
    liquidity: float
    logo: str
    name: str
    symbol: str
    volume24hUSD: float
    volume24hChangePercent: float
    fdv: float
    marketcap: float
    price: float
    price24hChangePercent: float
    description: str
    twitter: str
    website: str
    telegram: str
    def __init__(self, address: _Optional[str] = ..., decimals: _Optional[float] = ..., liquidity: _Optional[float] = ..., logo: _Optional[str] = ..., name: _Optional[str] = ..., symbol: _Optional[str] = ..., volume24hUSD: _Optional[float] = ..., volume24hChangePercent: _Optional[float] = ..., fdv: _Optional[float] = ..., marketcap: _Optional[float] = ..., price: _Optional[float] = ..., price24hChangePercent: _Optional[float] = ..., description: _Optional[str] = ..., twitter: _Optional[str] = ..., website: _Optional[str] = ..., telegram: _Optional[str] = ...) -> None: ...

class GetTokenTradersRequest(_message.Message):
    __slots__ = ("chain", "tokenAddress", "tokenTicker", "offset", "limit", "sortBy", "sortType", "timeFrame")
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    OFFSET_FIELD_NUMBER: _ClassVar[int]
    LIMIT_FIELD_NUMBER: _ClassVar[int]
    SORTBY_FIELD_NUMBER: _ClassVar[int]
    SORTTYPE_FIELD_NUMBER: _ClassVar[int]
    TIMEFRAME_FIELD_NUMBER: _ClassVar[int]
    chain: str
    tokenAddress: str
    tokenTicker: str
    offset: float
    limit: float
    sortBy: str
    sortType: str
    timeFrame: str
    def __init__(self, chain: _Optional[str] = ..., tokenAddress: _Optional[str] = ..., tokenTicker: _Optional[str] = ..., offset: _Optional[float] = ..., limit: _Optional[float] = ..., sortBy: _Optional[str] = ..., sortType: _Optional[str] = ..., timeFrame: _Optional[str] = ...) -> None: ...

class GetTokenTradersResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[TokenTrader]
    args: GetTokenTradersRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[TokenTrader, _Mapping]]] = ..., args: _Optional[_Union[GetTokenTradersRequest, _Mapping]] = ...) -> None: ...

class TokenTrader(_message.Message):
    __slots__ = ("owner", "tags", "volume", "trade", "tradeBuy", "tradeSell", "volumeBuy", "volumeSell")
    OWNER_FIELD_NUMBER: _ClassVar[int]
    TAGS_FIELD_NUMBER: _ClassVar[int]
    VOLUME_FIELD_NUMBER: _ClassVar[int]
    TRADE_FIELD_NUMBER: _ClassVar[int]
    TRADEBUY_FIELD_NUMBER: _ClassVar[int]
    TRADESELL_FIELD_NUMBER: _ClassVar[int]
    VOLUMEBUY_FIELD_NUMBER: _ClassVar[int]
    VOLUMESELL_FIELD_NUMBER: _ClassVar[int]
    owner: str
    tags: _containers.RepeatedScalarFieldContainer[str]
    volume: float
    trade: float
    tradeBuy: float
    tradeSell: float
    volumeBuy: float
    volumeSell: float
    def __init__(self, owner: _Optional[str] = ..., tags: _Optional[_Iterable[str]] = ..., volume: _Optional[float] = ..., trade: _Optional[float] = ..., tradeBuy: _Optional[float] = ..., tradeSell: _Optional[float] = ..., volumeBuy: _Optional[float] = ..., volumeSell: _Optional[float] = ...) -> None: ...

class GetTokenTradesRequest(_message.Message):
    __slots__ = ("chain", "tokenAddress", "tokenTicker", "offset", "limit", "sortBy", "sortType", "timeFrame", "txType")
    CHAIN_FIELD_NUMBER: _ClassVar[int]
    TOKENADDRESS_FIELD_NUMBER: _ClassVar[int]
    TOKENTICKER_FIELD_NUMBER: _ClassVar[int]
    OFFSET_FIELD_NUMBER: _ClassVar[int]
    LIMIT_FIELD_NUMBER: _ClassVar[int]
    SORTBY_FIELD_NUMBER: _ClassVar[int]
    SORTTYPE_FIELD_NUMBER: _ClassVar[int]
    TIMEFRAME_FIELD_NUMBER: _ClassVar[int]
    TXTYPE_FIELD_NUMBER: _ClassVar[int]
    chain: str
    tokenAddress: str
    tokenTicker: str
    offset: float
    limit: float
    sortBy: str
    sortType: str
    timeFrame: str
    txType: str
    def __init__(self, chain: _Optional[str] = ..., tokenAddress: _Optional[str] = ..., tokenTicker: _Optional[str] = ..., offset: _Optional[float] = ..., limit: _Optional[float] = ..., sortBy: _Optional[str] = ..., sortType: _Optional[str] = ..., timeFrame: _Optional[str] = ..., txType: _Optional[str] = ...) -> None: ...

class GetTokenTradesResponse(_message.Message):
    __slots__ = ("success", "error", "result", "args")
    SUCCESS_FIELD_NUMBER: _ClassVar[int]
    ERROR_FIELD_NUMBER: _ClassVar[int]
    RESULT_FIELD_NUMBER: _ClassVar[int]
    ARGS_FIELD_NUMBER: _ClassVar[int]
    success: bool
    error: str
    result: _containers.RepeatedCompositeFieldContainer[TokenTrade]
    args: GetTokenTradesRequest
    def __init__(self, success: bool = ..., error: _Optional[str] = ..., result: _Optional[_Iterable[_Union[TokenTrade, _Mapping]]] = ..., args: _Optional[_Union[GetTokenTradesRequest, _Mapping]] = ...) -> None: ...

class TokenTrade(_message.Message):
    __slots__ = ("txHash", "source", "blockUnixTime", "owner", "side", "pricePair", "to", "poolId", "txType")
    TXHASH_FIELD_NUMBER: _ClassVar[int]
    SOURCE_FIELD_NUMBER: _ClassVar[int]
    BLOCKUNIXTIME_FIELD_NUMBER: _ClassVar[int]
    OWNER_FIELD_NUMBER: _ClassVar[int]
    SIDE_FIELD_NUMBER: _ClassVar[int]
    PRICEPAIR_FIELD_NUMBER: _ClassVar[int]
    FROM_FIELD_NUMBER: _ClassVar[int]
    TO_FIELD_NUMBER: _ClassVar[int]
    POOLID_FIELD_NUMBER: _ClassVar[int]
    TXTYPE_FIELD_NUMBER: _ClassVar[int]
    txHash: str
    source: str
    blockUnixTime: float
    owner: str
    side: str
    pricePair: float
    to: Token
    poolId: str
    txType: str
    def __init__(self, txHash: _Optional[str] = ..., source: _Optional[str] = ..., blockUnixTime: _Optional[float] = ..., owner: _Optional[str] = ..., side: _Optional[str] = ..., pricePair: _Optional[float] = ..., to: _Optional[_Union[Token, _Mapping]] = ..., poolId: _Optional[str] = ..., txType: _Optional[str] = ..., **kwargs) -> None: ...

class Token(_message.Message):
    __slots__ = ("symbol", "decimals", "address", "amount", "nearestPrice", "changeAmount")
    SYMBOL_FIELD_NUMBER: _ClassVar[int]
    DECIMALS_FIELD_NUMBER: _ClassVar[int]
    ADDRESS_FIELD_NUMBER: _ClassVar[int]
    AMOUNT_FIELD_NUMBER: _ClassVar[int]
    NEARESTPRICE_FIELD_NUMBER: _ClassVar[int]
    CHANGEAMOUNT_FIELD_NUMBER: _ClassVar[int]
    symbol: str
    decimals: float
    address: str
    amount: str
    nearestPrice: float
    changeAmount: float
    def __init__(self, symbol: _Optional[str] = ..., decimals: _Optional[float] = ..., address: _Optional[str] = ..., amount: _Optional[str] = ..., nearestPrice: _Optional[float] = ..., changeAmount: _Optional[float] = ...) -> None: ...
