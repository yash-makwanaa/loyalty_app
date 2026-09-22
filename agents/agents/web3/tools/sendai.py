import grpc
from typing import Annotated
from pydantic import BaseModel, Field, field_validator

from app.agents.web3.grpc_build.sendai_fun import sendai_fun_pb2_grpc, sendai_fun_pb2
from langchain_core.runnables import RunnableConfig
from app.utils import channel
from google.protobuf.json_format import MessageToJson
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = sendai_fun_pb2_grpc.SendAIStub(channel)


class SwapTokensSchema(BaseModel):
    amount: Annotated[float, Field(description="The amount to swap.")]
    buyTokenTicker: Annotated[str | None, Field(
        description="""The token ticker of the token being bought.
                    Example: 'SOL', 'USDC'"""
    )]
    buyTokenAddress: Annotated[str | None, Field(
        description="""The token contract address of the token being bought.
                    Provide this whenever available for better accuracy. 
                    Example: 'So11111111111111111111111111111111111111112' for SOL."""
    )]
    sellTokenTicker: Annotated[str | None, Field(
        description="""The token ticker of the token being sold.  
                    Example: 'SOL', 'USDC'"""
    )]
    sellTokenAddress: Annotated[str | None, Field(
        description="""The token contract address of the token being sold.
                    Provide this whenever available for better accuracy.
                    Example: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' for USDC."""
    )]

    @field_validator("amount")
    def must_be_positive(cls, value):
        if value <= 0:
            raise ValueError("Amount must be a positive number.")
        return value


class TransferSchema(BaseModel):
    amount: Annotated[float, Field(description="The amount to transfer.")]
    tokenTicker: Annotated[str | None, Field(
        description="""The token ticker of the token to transfer.
                    Example: 'SOL', 'USDC'."""
    )]
    tokenAddress: Annotated[str | None, Field(
        description="""The token ticker contract address of the token to transfer.
                    Provide this whenever available for better accuracy.
                    Example: 'So11111111111111111111111111111111111111112' for SOL."""
    )]
    recipientAddress: Annotated[str, Field(
        description="The recipient's wallet address."
    )]

    @field_validator("amount")
    def must_be_positive(cls, value):
        if value <= 0:
            raise ValueError("Amount must be a positive number.")
        return value


def swap_tokens(data: SwapTokensSchema, config: RunnableConfig):
    """ Swap one cryptocurrency for another crytocurrency.
        This function executes a token exchange, converting one cryptocurrency into another cryptocurrency.
        Examples: 
        - swap 0.00322 jup to sol 
        - buy 4M4ypzyZA7Sp2weYEMfnWuJ6wBVpNaMgaGTanmTspump for 0.0001 usdt
        - convert 10 sol to HJXh1XULVe2Mdp6mTKd5K7of1uFqBTbmcWzvBv6cpump 
        - exchange 10 FasH397CeZLNYWkd3wWK9vrmjd1z93n3b59DssRXpump to BQQzEvYT4knThhkSPBvSKBLg1LEczisWLhx5ydJipump """

    writer = get_stream_writer()
    writer({logs_key: f"Swapping {data.amount} {data.sellTokenTicker} for {data.buyTokenTicker}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = sendai_fun_pb2.SwapTokensRequest(
            userId=user_id, **data.model_dump())
        response = stub.swapTokens(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def transfer(data: TransferSchema, config: RunnableConfig):
    """ Transfer a cryptocurrency to a specified wallet address.
        This function sends cryptocurrency from the sender's wallet to recipient's wallet.
        Invoke this function **only when the intention is clearly to transfer cryptocurrency** between wallets.
        Examples: 
        - send 0.0001 sol to 2RjNF5j3bbNP8MvG2B7ugqYAjSNCrKBgXqSY4bEKEbL7
        - transfer 2 FasH397CeZLNYWkd3wWK9vrmjd1z93n3b59DssRXpump(Token contract address to transfer) to EqrSx4eDTgNo52UWw9BbktoZy8QjuqYCTcThh2uoiEcU(wallet)  """

    writer = get_stream_writer()
    writer({logs_key: f"Transferring {data.amount} {data.tokenTicker}."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = sendai_fun_pb2.TransferRequest(
            userId=user_id, **data.model_dump())
        response = stub.transfer(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}
