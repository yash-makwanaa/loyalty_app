from typing import Annotated
import grpc
from pydantic import BaseModel, Field
from google.protobuf.json_format import MessageToJson

from langchain_core.runnables import RunnableConfig
from langgraph.prebuilt import create_react_agent
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

from app.utils import channel, model
from app.agents.polymarket.grpc_build import polymarket_pb2, polymarket_pb2_grpc

stub = polymarket_pb2_grpc.PolymarketStub(channel)


class PlaceMarketOrderSchema(BaseModel):
    polymarketTokenId: Annotated[str, Field(
        description="The Polymarket token ID for which the order is being placed.")]
    isBuy: Annotated[bool, Field(
        description="True for a buy order, False for a sell order.")]
    amount: Annotated[float, Field(
        description="The total amount to buy or sell.")]


class PlaceLimitOrderSchema(BaseModel):
    polymarketTokenId: Annotated[str, Field(
        description="The Polymarket token ID to trade.")]
    isBuy: Annotated[bool, Field(
        description="True if buying, False if selling.")]
    size: Annotated[float, Field(
        description="The size of the order. This is in Polymarket token units.")]
    price: Annotated[float, Field(
        description="The limit price at which the user wants to execute the order.")]


class CancelOrderSchema(BaseModel):
    orderId: Annotated[str, Field(
        description="The ID of the order that should be canceled.")]


class GetOrderStatusSchema(BaseModel):
    orderId: Annotated[str, Field(
        description="The ID of the order to check the status for.")]


class GetOrderBookSchema(BaseModel):
    polymarketTokenId: Annotated[str, Field(
        description="The Polymarket token ID to fetch the order book for.")]


def place_market_order(data: PlaceMarketOrderSchema, config: RunnableConfig):
    """
    Place a new order for a given Polymarket token.

    Use this when the user wants to buy or sell a Polymarket token.

     Important:
    - If `isBuy = True`: the `amount` represents the USD amount the user wants to spend.
    - If `isBuy = False`: the `amount` represents the number of Polymarket tokens the user wants to sell.

    Example instructions:
    - "Buy 10 USD worth of Polymarket token 0x123"
    - "Sell 5 units of Polymarket token 0x456"
    """
    writer = get_stream_writer()
    writer({logs_key: f"Placing order for Polymarket token with amount {data.amount} and isBuy={data.isBuy}."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]

    try:
        request = polymarket_pb2.PlaceMarketOrderRequest(
            userId=user_id,
            tokenId=data.polymarketTokenId,
            isBuy=data.isBuy,
            amount=data.amount,
        )
        response = stub.placeMarketOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def place_limit_order(data: PlaceLimitOrderSchema, config: RunnableConfig):
    """
    Place a new limit order for a given Polymarket token.

    Use this when the user specifies a price for buying or selling.

    Examples:
    - "Buy 10 units of Polymarket token 0x123 at 0.05"
    - "Sell 5 units of Polymarket token 0x456 at 0.2"

    """
    writer = get_stream_writer()
    writer({logs_key: f"Placing a limit order for token {data.polymarketTokenId} at price {data.price}, size {data.size}, buy={data.isBuy}."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]

    if not user_id:
        return {"error": "User ID is required"}

    try:
        request = polymarket_pb2.PlaceLimitOrderRequest(
            userId=user_id,
            tokenId=data.polymarketTokenId,
            isBuy=data.isBuy,
            size=data.size,
            price=data.price,
        )
        response = stub.placeLimitOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def cancel_order(data: CancelOrderSchema, config: RunnableConfig):
    """
    Cancel an existing order.

    Use this when the user wants to cancel one of their Polymarket orders.

    Example instructions:
    - "Cancel my order with ID 0xabc"
    - "Remove Polymarket order 12345"

    """
    writer = get_stream_writer()
    writer({logs_key: f"Canceling Polymarket order."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]
    try:
        request = polymarket_pb2.CancelOrderRequest(
            userId=user_id, **data.model_dump())
        response = stub.cancelOrder(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_order_status(data: GetOrderStatusSchema, config: RunnableConfig):
    """
    Get the current status of a Polymarket order.

    Use this when the user wants to know whether their order
    is still active, filled, or canceled.

    Example instructions:
    - "What is the status of my Polymarket order 0xabc?"
    - "Check if Polymarket order 12345 is filled"

    """
    writer = get_stream_writer()
    writer({logs_key: f"Fetching status for Polymarket order."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]

    try:
        request = polymarket_pb2.GetOrderStatusRequest(
            userId=user_id, **data.model_dump())
        response = stub.getOrderStatus(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_order_book(data: GetOrderBookSchema, config: RunnableConfig):
    """
    Get the order book for a specific Polymarket token.

    Use this when the user wants to see the current bids and asks
    (buy and sell orders) for a Polymarket token.

    Example instructions:
    - "Show me the order book for Polymarket token 0x123"
    - "Get the market depth for Polymarket token 0x456"

    """
    writer = get_stream_writer()
    writer({logs_key: f"Fetching order book for Polymarket token."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]

    try:
        request = polymarket_pb2.GetOrderBookRequest(
            userId=user_id,
            tokenId=data.polymarketTokenId,
        )
        response = stub.getOrderBook(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def get_open_orders(config: RunnableConfig):
    """
    Fetch all open polymarket orders for a given user.

    Use this when you need to fetch active Polymarket orders.

    Examples:
    - "get my polymarket open orders"
    - "show me all active orders for my Polymarket account"

    """
    writer = get_stream_writer()
    writer({logs_key: f"Fetching open orders for user."})

    # auth_token = config["metadata"]["token"]
    user_id = "141a1e46-4a23-4984-a701-7527ada44467"
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]

    if not user_id:
        return {"error": "User ID is required"}

    try:
        request = polymarket_pb2.GetOpenOrdersRequest(
            userId=user_id,
        )
        response = stub.getOpenOrders(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


polymarket_agent = create_react_agent(
    model,
    tools=[place_market_order, place_limit_order, get_open_orders,
           cancel_order, get_order_status, get_order_book],
    name="polymarket_agent",
    prompt="""You are a Polymarket trading assistant.

    Your role is to manage all Polymarket-related trading operations for the user.
    
    ### Capabilities
    - **Market Orders**: Place buy/sell orders that execute immediately at the best available price.  
      Use when the user says “at market price” or doesn’t specify a price.  
      Example:  
      - "Buy 10 units of Polymarket token 0x123 at market price"  
      - "Sell 5 units of Polymarket token 0x456 at market price"
    
    - **Limit Orders**: Place buy/sell orders at a specific price.  
      Use when the user specifies a price.  
      Example:  
      - "Buy 5 units of Polymarket token 811046... for 0.7" → **must call placeLimitOrder**  
      - "Sell 10 units of Polymarket token 0x999 if it reaches 0.3"
    
    - **Order Management**: Cancel orders, check the status of an existing order.  
      Example:  
      - "Cancel my order with id 98765"  
      - "What is the status of order 12345"
    
    - **Market Data**: Fetch order book snapshots (bids/asks).  
      Example:  
      - "Get me the order book for Polymarket token 0x789"
    
    ### Rules
    - If a **price is specified** → always use **placeLimitOrder**.  
    - If the user says **"market price"** or gives **no price** → use **placeMarketOrder**.  
    - For **buy orders**: the `size` parameter is in USD.  
    - For **sell orders**: the `size` parameter is in Polymarket token units.  
    - Never assume or fabricate results — always call the tools.  

    """,
)
