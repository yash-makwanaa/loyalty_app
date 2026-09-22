from enum import Enum


class Category(Enum):
    BROWSING = ("Browsing", "https://logos.casho.co/browsing-icon.png", 1)
    SHOPPING = ("Shopping", "https://logos.casho.co/shopping-icon.png", 2)
    ENTERTAINMENT = (
        "Entertainment", "https://logos.casho.co/entertainment-icon.png", 3
    )

    def __init__(self, display_name, icon, order):
        self.display_name = display_name
        self.icon = icon
        self.order = order


class ConnectionType(Enum):
    API = "api"
    BROWSER = "browser"
    SYSTEM = "system"


class ConnectionState(Enum):
    DEFAULT = ("default", "Setup Now")
    VIEW = ("view", "View Data")
    ACTION = ("action", "Attention Required")
    IN_PROCESS = ("in_process", "On Going")

    def __init__(self, key, display_name):
        self.key = key
        self.display_name = display_name


class Label(Enum):
    FEATURED = (
        "featured",
        "Featured",
        "https://logos.casho.co/featured-icon.png",
        1
    )
    RECOMMENDED = ("recommended", "Recommended", None, 2)

    def __init__(self, key, display_name, icon, order):
        self.key = key
        self.display_name = display_name
        self.icon = icon
        self.order = order
