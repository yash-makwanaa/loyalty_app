from langgraph.prebuilt import create_react_agent
from app.agents.hyperliquid.tools.cancel_order import cancel_order
from app.agents.hyperliquid.tools.get_open_orders import get_open_orders
from app.agents.hyperliquid.tools.get_order_history import get_order_history
from app.agents.hyperliquid.tools.get_order_status import get_order_status
from app.agents.hyperliquid.tools.get_user_portfolio import get_user_portfolio
from app.agents.hyperliquid.tools.open_perp_order import open_perp_order
from app.agents.hyperliquid.tools.open_spot_order import open_spot_order
from app.agents.hyperliquid.tools.perp_to_spot import perp_to_spot
from app.agents.hyperliquid.tools.spot_to_perp import spot_to_perp
from app.utils import model


hyperliquid_agent = create_react_agent(
    model,
    tools=[cancel_order, get_open_orders, get_order_history, get_order_status,
           get_user_portfolio, open_perp_order, open_spot_order, perp_to_spot, spot_to_perp],
    name="hyperliquid_agent",
    prompt="""You are a Perps and Spot account Manager,managing 
    
    Available tools:
        - cancel_order: To cancel any order for spot or perp.
        - get_open_orders: To fetch open orders.
        - get_order_history: To fetch the order history.
        - get_order_status: To fetch the order status of a specific order.
        - get_user_portfolio: To fetch users account portfolio for spots and perps.
        - open_perp_order: Place a perp order for buy/sell.
        - open_spot_order: Place a spot order for buy/sell. 
        - perp_to_spot: Transfer USDC from perp account to spot.
        - spot_to_perp: Transfer USDC from spot account to perp.
            
    # EXAMPLE QUERIES & LOGIC
    
    - "get my open orders for perps/spot account"  
        → Call get_open_orders 
    - "cancel my order for PURR with id 139722493705"  
        → Call cancel_order with params order_id=139722493705 buy_token=PURR
    - "get my transactions for perps/spot"  
        → Call get_order_history 
    - "what is the status of order 139722493705"
        → Call get_order_status with params order_id=139722493705
    - "get my portfolio details for perps/spot"
        → Call get_user_portfolio
    - "Buy 0.34 OP at 0.1 with 5x leverage"
        → Call open_perp_order with params is_buy=true size=0.34 limit_price= 0.1 buy_token="OP" leverage= 5
    - "Buy 0.34 PURR/USDC at 0.1 "
        → Call open_spot_order with params is_buy=true size=0.34 limit_price= 0.1 buy_token="PURR/USDC"
    - "transfer 10 usd from perp to spot."
        → Call perp_to_spot with params amount=10
    - "transfer 10 usd from spot to perp."
        → Call spot_to_perp with params amount=10
    """,
)
