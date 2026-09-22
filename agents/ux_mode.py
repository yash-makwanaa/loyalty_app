import os
from enum import Enum

logs_key = "logs"
class UXMode(Enum):
    UI = "ui"
    Audio = "audio"

mode = UXMode(os.getenv("UX_MODE", UXMode.UI))