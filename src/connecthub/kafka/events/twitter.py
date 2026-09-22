import logging
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from datetime import datetime
from connection.models import UserConnection
from connection.constant import ConnectionState
from connection.platform import TWITTER_KEY

logger = logging.getLogger("connecthub_app")


@register_topic(Topics.TWITTER_CONNECTION.value)
class TwitterConnectEventHandler:

    @staticmethod
    def consume_twitter_connected(message: IEvent):
        user_id = message.data['user_id']
        account_id = message.data['account']
        date_string = message.data['last_activated']
        date = datetime.strptime(date_string, "%Y-%m-%dT%H:%M:%S.%f%z")
        params = {
            'state': ConnectionState.VIEW.key,
            'last_updated': date,
            'last_activated': date,
            'shadow_user_id': user_id, 
            'platform_key': TWITTER_KEY,
        }
        UserConnection.objects.update_or_create(
            account_id=account_id,
            defaults=params
        )

    @staticmethod
    def consume_twitter_disconnected(message: IEvent):
        account_id = message.data['twitter_account_id']
        date_string = message.data['last_deactivated']
        date = datetime.strptime(date_string, "%Y-%m-%dT%H:%M:%S.%f%z")
        params = {
            'state': ConnectionState.ACTION.key,
            'last_updated': date,
            'last_deactivated': date
        }
        UserConnection.objects.update_or_create(
            account_id=account_id,
            defaults=params
        )
