import grpc
from typing import Annotated, List
from pydantic import BaseModel, Field, field_validator

from app.agents.web3.grpc_build.lifi import lifi_pb2, lifi_pb2_grpc
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = lifi_pb2_grpc.LifiStub(channel)


class ExchangeTokensSchema(BaseModel):
    amount: Annotated[str, Field(
        description="The amount of tokens to swap."
    )]

    buyTokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token being bought.
        Examples: 'ETH', 'USDT', 'BNB'
         Tip: Use token contract address when possible for more accurate swaps.
        """
    )]

    buyTokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token being bought (if applicable).
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        Example: '0xdAC17F958D2ee523a2206206994597C13D831ec7' for USDT on Ethereum.
        """
    )]

    sellTokenTicker: Annotated[str | None, Field(
        default=None,
        description="""
        The ticker symbol of the token being sold.
        Examples: 'ETH', 'DAI', 'BNB'
        Tip: Use token contract address when possible for more accurate swaps.
        """
    )]

    sellTokenAddress: Annotated[str | None, Field(
        default=None,
        description="""
        The contract address of the token being sold (if applicable).
        Highly recommended for precise execution.
        Do not assume any token contract addresses.
        Only use contract addresses if explicitly provided by the user.
        Example: '11111111111111111111111111111111' for SOL on SOL.
        """
    )]

    fromChain: Annotated[str, Field(
        description="""
        The source blockchain network.
        Currently supported:  'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
         """
    )]

    toChain: Annotated[str, Field(
        description="""
        The destination blockchain network.
        Currently supported:  'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
         """
    )]
    walletType: Annotated[str,Field(
        description="""
        The walletType which needs to be used.
        Options: 'SVM','EVM'
        When the chains are SVM then pass SVM
        when the chains are EVM then pass EVM
        """
    ) ]




# class ExchangeTokensBatchSchema(BaseModel):
#     swaps: List[ExchangeTokensSchema]


def exchange_tokens(data: ExchangeTokensSchema, config: RunnableConfig):

    """

    Swap or bridge tokens across supported blockchains (ETH, BAS, BSC, ARB, POL).

    Rules for usage:
    - If the user provides either a token ticker (e.g., 'CAKE', 'BNB') or a contract address, proceed directly with the swap. **Do NOT ask for a contract address if a ticker is present.**
    - Only ask the user for additional token info if both ticker and address are missing for either buy, sell or bridge token.
    - Never invent or assume a contract address.
    - If BOTH token ticker and contract address are provided for a buy or sell token, always send BOTH fields to the tool call. Do not drop or ignore either value.


    # Input Requirements:
    - amount (required): Number of tokens to swap or bridge (must be a positive number).
    - fromChain / toChain (required): The source and destination blockchains.
        * If the user does not specify either the source or destination chain,
        do NOT assume a default. Always ask the user to specify the missing chain
        (e.g., "Which blockchain would you like to use for this swap?").
        * Supported: 'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'
        * Normalize user input: 'ethereum', 'eth', 'eth mainnet' → 'eth', etc.
    - When performing swaps or bridges:
    - Always use both the token ticker and contract address if both are available.
    *If the token address is available (from balances, trending tokens, or user input), always pass it to the backend.
    *Never omit the contract address when it's available, even if a ticker is also present.
    *If both are missing or ambiguous, only then ask the user.
    - buyTokenTicker/sellTokenTicker or buyTokenAddress/sellTokenAddress (one required for each side): If ambiguous or missing, ask the user for clarification.
    - Never invent or assume a contract address.
    - Whenever you fetch or receive token information that includes both the ticker and the contract address (for example, from a wallet balance or trending tokens API/tool), ALWAYS pass BOTH the ticker and the address to subsequent tool calls (like swaps or bridges). If a contract address is available, include it in the tool input. Only omit the address if it is truly unavailable.
    - If the contract address is not available, **omit the field entirely** (do not include it at all in the tool input). Do **not** pass 'null', 'None', an empty string, or the word 'undefined'.



    Do not make up token prices or assume transaction success. Always call this tool when swaps are involved.

    ### Example queries (all are valid):
    - "Swap 10 BNB to USDT on BSC"
    - "Swap 100 USDC on ETH to BNB on BSC"
    - "exchange 0.5 ETH on base to USDT on sonic"
    - "Buy token 0xabc... on sonic using 50 USDT from bsc"
    - "swap 100 USDC to ETH on etherum"
    - "Exchange all my SOL to USDC and bridge to Polygon"
    - "Bridge 10 USDC from BSC to ETH"

    # Chain Normalization:
    Normalize user chain names to one of: 'ETHEREUM', 'BASE', 'BSC', 'ARBITRUM', 'POLYGON'.
    Example mapping:
    - 'ethereum', 'eth', 'eth mainnet' → ETHEREUM
    - 'base', 'base chain', 'coinbase' → BASE
    - 'bsc', 'binance chain', 'binance smart chain' → BSC
    - 'arbitrum', 'arbitrum one', 'arb' → ARBITRUM
    - 'polygon', 'polygon mainnet' → POLYGON
    Always use this contract address 11111111111111111111111111111111 for SOL


    # Output:
    Always return the actual backend result. Never invent swap rates, prices, confirmations, or addresses.


    Do not assume any token contract addresses.
    Only use contract addresses if explicitly provided by the user.
    """
    # Important Notes:
    # It also supports batch processing of multiple swaps in a single request.

    writer = get_stream_writer()
    writer({logs_key: f"Initiating swaps "})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        # swaps_proto = []
        # for swap in data.swaps:
        #     swaps_proto.append(
        #         lifi_pb2.ExchangeTokensParams(
        #             amount=swap.amount,
        #             buyTokenTicker=swap.buyTokenTicker,
        #             buyTokenAddress=swap.buyTokenAddress,
        #             sellTokenTicker=swap.sellTokenTicker,
        #             sellTokenAddress=swap.sellTokenAddress,
        #             fromChain=swap.fromChain,
        #             toChain=swap.toChain,
        #         )
        #     )
        # request = lifi_pb2.ExchangeTokensRequest(
        #     userId=user_id, swaps=swaps_proto)
        request = lifi_pb2.ExchangeTokensRequest(
            userId=user_id, **data.model_dump())
        response = stub.exchangeTokens(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}