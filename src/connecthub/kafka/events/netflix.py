import logging
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from datetime import datetime
from connection.models import UserConnection
from connection.constant import ConnectionState
from connection.platform import NETFLIX_KEY

logger = logging.getLogger("connecthub_app")


@register_topic(Topics.NETFLIX_CONNECTION.value)
class NetflixConnectEventHandler:

    @staticmethod
    def consume_netflix_connected(message: IEvent):
        user_id = message.data['user_id']
        account_id = message.data['account']
        date_string = message.data['last_activated']
        date = datetime.strptime(date_string, "%Y-%m-%dT%H:%M:%S.%f%z")
        params = {
            'state': ConnectionState.VIEW.key,
            'last_updated': date,
            'last_activated': date,
            'shadow_user_id': user_id,
            'platform_key': NETFLIX_KEY,
        }
        UserConnection.objects.update_or_create(
            account_id=account_id,
            defaults=params
        )

    @staticmethod
    def consume_netflix_disconnected(message: IEvent):
        account_id = message.data['account']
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

    @staticmethod
    def consume_netflix_timer_exceeded(message: IEvent):
        account_id = message.data['account']
        params = {
            'state': ConnectionState.ACTION.key,
            'last_updated': datetime.now()
        }
        UserConnection.objects.update_or_create(
            account_id=account_id,
            defaults=params
        )
