import logging
from shared.broker import register_topic
from kafka.config import Topics

logger = logging.getLogger("connecthub_app")

@register_topic(Topics.CONNECT_HUB.value)
class ConnectHubEventHandler: 
    @staticmethod
    def produce_credit_active_bonus():
        return 'CREDIT_ACTIVE_BONUS'
    
