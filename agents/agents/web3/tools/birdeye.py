import grpc
from typing import Annotated
from pydantic import BaseModel, Field, field_validator

from langchain_core.runnables import RunnableConfig
from app.agents.web3.grpc_build.birdeye import birdeye_pb2_grpc, birdeye_pb2
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = birdeye_pb2_grpc.BirdeyeStub(channel)


class TokenOHLCVSchema(BaseModel):
    tokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]
    chain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported:  'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
        """
    )]
    tokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token.
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        """
    )]
    intervalType: Annotated[str, Field(
        description=f"The time interval for the OHLCV data. Choose from: {'1m','3m','5m', '15m', '30m','1H','2H','4H','6H','8H', '12H','1D','3D','1W','1M'}"
    )]
    currency: Annotated[str, Field(
        description='The currency to return prices in. Must be either "usd" or "native". Defaults to "usd"'
    )]
    timeFrom: Annotated[float, Field(
        description="Start time as Unix timestamp in seconds. With Reference to the current time."
    )]
    timeTo: Annotated[float, Field(
        description="The end time to get data until, as a Unix timestamp in seconds. With Reference to the current time."
    )]

    @field_validator("tokenTicker")
    def to_uppercase(cls, value):
        if value:
            return value.upper()
        return value


class TokenInfoSchema(BaseModel):
    tokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]
    chain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported: 'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
         """
    )]
    tokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token.
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        """
    )]


class TokenHoldersSchema(BaseModel):
    tokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]
    chain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported: 'SOLANA'
         """
    )]
    tokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token.
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        """
    )]
    offset: Annotated[int, Field(
        default=0,
        description="""
        Offset for the response list. between 0 to 10000
        Defaults to 0.
        """
    )]
    limit: Annotated[int, Field(
        default=10,
        description="""
        Max number of results in a single response. between 1 to 100
        Defaults to 10.
        """
    )]


class TokenTradersSchema(BaseModel):
    tokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]
    chain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported: 'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
         """
    )]
    tokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token.
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        """
    )]
    offset: Annotated[int, Field(
        default=0,
        description="""
        Offset for the response list. between 0 to 10000
        Defaults to 0.
        """
    )]
    limit: Annotated[int, Field(
        default=10,
        description="""
        Max number of results in a single response. between 1 to 10
        Defaults to 10.
        """
    )]
    timeFrame: Annotated[str | None, Field(
        default='24h',
        description="""
        The time frame for the traders data.
        Options: '24h','30m','1h','2h','4h','6h','8h', '12h',
        """
    )]
    sortBy: Annotated[str | None, Field(
        default='volume',
        description="""
        The field to sort the traders by.
        Options: 'trade', 'volume'.
        Defaults to 'volume'.
        """
    )]
    sortType: Annotated[str | None, Field(
        default='desc',
        description="""
        The sort order for the traders.
        Options: 'asc', 'desc'.
        Defaults to 'desc'.
        """
    )]
class TokenTradesSchema(BaseModel):
    tokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]
    chain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported: 'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
         """
    )]
    tokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token.
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        """
    )]
    offset: Annotated[int, Field(
        default=0,
        description="""
        Offset for the response list. between 0 to 10000
        Defaults to 0.
        """
    )]
    limit: Annotated[int, Field(
        default=10,
        description="""
        Max number of results in a single response. between 1 to 50
        Defaults to 10.
        """
    )]
    sortType: Annotated[str | None, Field(
        default='desc',
        description="""
        The sort order for the traders.
        Options: 'asc', 'desc'.
        Defaults to 'desc'.
        """
    )]
    txType: Annotated[str | None, Field(
        default='swap',
        description="""
        The type of transactions to filter by.
        Options: 'all', 'add', 'remove', 'swap.
        Defaults to 'swap'.
        """
    )]


class TrendingTokensSchema(BaseModel):
    sortBy: Annotated[str, Field(
        description="Sort the tokens by. Available options ['rank','volume24hUSD','liquidity']. Defaults to 'rank'."
    )]
    sortType: Annotated[str, Field(
        description="Sort order: 'asc' or 'desc'. Defaults to 'asc'."
    )]
    offset: Annotated[int, Field(
        description='Offset for the response list. Defaults to 0.'
    )]
    limit: Annotated[int, Field(
        description='Max number of results in a single response. Defaults to 20.'
    )]
    chain: Annotated[str, Field(
        description="The chain for which the trending tokens are to be fetched.Currently supported: 'ethereum, bsc, arbitrum, base, solana' Default: 'solana''"
    )]


def get_token_OHLCV(data: TokenOHLCVSchema, config: RunnableConfig):

    """Get the OHLCV data for a cryptocurrency.Add commentMore actions
        Examples:
        - what is the price variation of SOL in the last 1 hour?
        - show me the price history of USDC for the last 1 day 
        - get the price fulctuation of ETH in the last 1 week """

    writer = get_stream_writer()
    writer({logs_key: f"Loading price history for {data.tokenTicker}."})
    token = config["metadata"]["token"]

    if not token:
        return {"error": "Token is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTokenOHLCVRequest(
            **data.model_dump())
        response = stub.getTokenOHLCV(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_trending_tokens(data: TrendingTokensSchema, config: RunnableConfig):
    """Get the trending cryptocurrency tokens.Add commentMore actions
        Examples:
        - show me the 5 trending tokens
        - what are the top 10 trending tokens?
        - give me the most popular token right now
        - which 5 tokens are gaining traction? """
    
    writer = get_stream_writer()
    writer({logs_key: f"Looking up trending tokens."})
    token = config["metadata"]["token"]
    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTrendingTokensRequest(**data.model_dump())
        response = stub.getTrendingTokens(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_token_info(data: TokenInfoSchema, config: RunnableConfig):
    """
    Return token info for a given token ticker on a specific chain.
    Example: "Get info for USDC on BSC".
    """
    writer = get_stream_writer()
    writer({logs_key: f"Loading token info for {data.tokenTicker}."})
    token = config["metadata"]["token"]

    if not token:
        return {"error": "Token is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTokenInfoRequest(
            **data.model_dump())
        response = stub.getTokenInfo(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_token_holders(data: TokenHoldersSchema, config: RunnableConfig):
    """
    Return token holders for a given token ticker on a specific chain.
    Example: "Get holders for USDC on BSC".
    """
    writer = get_stream_writer()
    writer({logs_key: f"Loading token holders for {data.tokenTicker}."})
    token = config["metadata"]["token"]

    if not token:
        return {"error": "Token is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTokenHoldersRequest(
            **data.model_dump())
        response = stub.getTokenHolders(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_token_traders(data: TokenTradersSchema, config: RunnableConfig):
    """
    Return token traders for a given token ticker on a specific chain.
    Example: "Get traders for USDC on BSC".
    """
    writer = get_stream_writer()
    writer({logs_key: f"Loading token traders for {data.tokenTicker}."})
    token = config["metadata"]["token"]

    if not token:
        return {"error": "Token is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTokenTradersRequest(
            **data.model_dump())
        response = stub.getTokenTraders(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}

def get_token_trades(data: TokenTradesSchema, config: RunnableConfig):
    """
    Return token trades for a given token on a specific chain.
    Example: "Get trades for USDC on BSC".
    """
    writer = get_stream_writer()
    writer({logs_key: f"Loading token trades for {data.tokenTicker}."})
    token = config["metadata"]["token"]

    if not token:
        return {"error": "Token is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = birdeye_pb2.GetTokenTradesRequest(
            **data.model_dump())
        response = stub.getTokenTrades(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}