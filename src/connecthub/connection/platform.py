from dataclasses import dataclass
from typing import Dict
from .constant import Category, ConnectionState, ConnectionType, Label
from django.conf import settings


class Platform:
    bonus_points: int = 100
    is_active: bool = True
    geo_sensitive: bool = False
    active_bonus: int = 0
    hasBonus: bool = True
    has_insights: bool = False

    def __init__(self, **kwargs):
        for key, value in kwargs.items():
            setattr(self, key, value)


GMAIL_KEY = "gmail"
AMAZON_KEY = "amazon"
FLIPKART_KEY = "flipkart"
METAMASK_KEY = "metamask"
TWITTER_KEY = "twitter"
DISCORD_KEY = "discord"
STEAM_KEY = "steam"
NETFLIX_KEY = 'netflix'
TAKEOUT_KEY = 'takeout'


GMAIL = Platform(
    key=GMAIL_KEY,
    icon="https://logos.casho.co/gmail-icon.svg",
    background_color="#F3F0FF",
    display_name="Gmail",
    description="Connect gmail to interact with AI agents",
    data_page_description="Learn insights from your browsing history.",
    states={
        ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
        ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
        ConnectionState.ACTION.key: ConnectionState.ACTION.display_name,
    },
    category=Category.BROWSING,
    connection_type=ConnectionType.API,
    order=1,
    template_variables={
        "app_name": "Gmail",
        "data_type": "Browsing History",
    },
    bonus_points=settings.GMAIL_CONNECTION_BONUS,
    active_bonus=settings.GMAIL_ACTIVE_BONUS,
    ** {Label.FEATURED.key: True},
    ** {Label.RECOMMENDED.key: False}
)


# AMAZON = Platform(
#     key=AMAZON_KEY,
#     icon="https://logos.casho.co/amazon-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Amazon",
#     description="Connect amazon to interact with AI agents",
#     data_page_description="Learn insights from your order history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.SHOPPING,
#     connection_type=ConnectionType.BROWSER,
#     order=1,
#     template_variables={
#         "app_name": "Amazon",
#         "data_type": "Order History",
#     },
#     geo_sensitive=False,
#     has_insights=True,
#     bonus_points=settings.AMAZON_CONNECTION_BONUS,
#     active_bonus=settings.AMAZON_ACTIVE_BONUS,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# FLIPKART = Platform(
#     key=FLIPKART_KEY,
#     icon="https://logos.casho.co/flipkart-icon.svg",
#     is_active=False,
#     background_color="#F3F0FF",
#     display_name="Flipkart",
#     description="Connect flipkart to interact with AI agents",
#     data_page_description="Learn insights from your order history.",
#     geo_sensitive=True,
#     bonus_points=settings.FLIPKART_CONNECTION_BONUS,
#     active_bonus=settings.FLIPKART_ACTIVE_BONUS,
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.SHOPPING,
#     connection_type=ConnectionType.BROWSER,
#     order=2,
#     template_variables={
#         "app_name": "Flipkart",
#         "data_type": "Order History",
#     },
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# METAMASK = Platform(
#     key=METAMASK_KEY,
#     is_active=False,
#     icon="https://logos.casho.co/metamask-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Metamask",
#     description="Connect metamask to interact with AI agents",
#     data_page_description="Learn insights from your transaction history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.BROWSING,
#     connection_type=ConnectionType.API,
#     order=3,
#     template_variables={
#         "app_name": "Metamask",
#         "data_type": "Transaction History",
#     },
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# TWITTER = Platform(
#     key=TWITTER_KEY,
#     is_active=False,
#     icon="https://logos.casho.co/twitter-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Twitter",
#     description="Connect twitter to interact with AI agents",
#     data_page_description="Learn insights from your transaction history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.BROWSING,
#     connection_type=ConnectionType.API,
#     order=3,
#     template_variables={
#         "app_name": "Twitter",
#         "data_type": "Transaction History",
#     },
#     bonus_points=settings.TWITTER_CONNECTION_BONUS,
#     hasBonus=False,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# DISCORD = Platform(
#     key=DISCORD_KEY,
#     is_active=False,
#     icon="https://logos.casho.co/discord-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Discord",
#     description="Connect discord to interact with AI agents",
#     data_page_description="Learn insights from your transaction history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.BROWSING,
#     connection_type=ConnectionType.API,
#     order=3,
#     template_variables={
#         "app_name": "Discord",
#         "data_type": "Transaction History",
#     },
#     bonus_points=settings.DISCORD_CONNECTION_BONUS,
#     hasBonus=False,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# STEAM = Platform(
#     key=STEAM_KEY,
#     is_active=False,
#     icon="https://logos.casho.co/steam-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Steam",
#     description="Connect steam to interact with AI agents",
#     data_page_description="Learn insights from your transaction history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.BROWSING,
#     connection_type=ConnectionType.API,
#     order=3,
#     template_variables={
#         "app_name": "Steam",
#         "data_type": "Transaction History",
#     },
#     bonus_points=settings.STEAM_CONNECTION_BONUS,
#     hasBonus=False,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# NETFLIX = Platform(
#     key=NETFLIX_KEY,
#     is_active=True,
#     icon="https://logos.casho.co/netflix-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Netflix",
#     description="Connect netflix to interact with AI agents",
#     data_page_description="Learn insights from your viewing history.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name
#     },
#     category=Category.ENTERTAINMENT,
#     connection_type=ConnectionType.BROWSER,
#     order=3,
#     template_variables={
#         "app_name": "netflix",
#         "data_type": "Viewing History",
#     },
#     bonus_points=settings.NETFLIX_CONNECTION_BONUS,
#     has_insights=True,
#     active_bonus=settings.NETFLIX_ACTIVE_BONUS,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

# TAKEOUT = Platform(
#     key=TAKEOUT_KEY,
#     is_active=False,
#     icon="https://logos.casho.co/gmail-icon.svg",
#     background_color="#F3F0FF",
#     display_name="Takeout",
#     description="Connect google to interact with AI agents",
#     data_page_description="Learn insights from your google data.",
#     states={
#         ConnectionState.DEFAULT.key: ConnectionState.DEFAULT.display_name,
#         ConnectionState.VIEW.key: ConnectionState.VIEW.display_name,
#         ConnectionState.ACTION.key: ConnectionState.ACTION.display_name,
#         ConnectionState.IN_PROCESS.key: ConnectionState.IN_PROCESS.display_name
#     },
#     category=Category.ENTERTAINMENT,
#     connection_type=ConnectionType.BROWSER,
#     order=3,
#     template_variables={
#         "app_name": "takeout",
#         "data_type": "google data",
#     },
#     bonus_points=settings.TAKEOUT_CONNECTION_BONUS,
#     ** {Label.RECOMMENDED.key: True},
#     ** {Label.FEATURED.key: False}
# )

platforms = [
    GMAIL
]
