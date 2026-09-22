import logging
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from connection.models import UserShadow

logger = logging.getLogger("connecthub_app")


@register_topic(Topics.USER.value)
class UserEventHandler:

    @staticmethod
    def consume_user_profile_updated(message: IEvent):
        user_id = message.data['user_id']
        params = {
            'user_display_name': message.data['first_name'],
        }
        UserShadow.objects.update_or_create(id=user_id, defaults=params)

    @staticmethod
    def consume_user_profile_deleted(message: IEvent):
        user_id = message.data['user_id']
        
        try:
            user = UserShadow.objects.filter(id=user_id)

            if user.exists():
                user.delete()
        except UserShadow.DoesNotExist:
            logger.error('error while deleting connect-hub data fro userId: %s',user_id)
