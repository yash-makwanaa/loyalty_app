import logging
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from quest.models import UserQuestActionCompletion

logger = logging.getLogger("questhub_app")


@register_topic(Topics.USER.value)
class UserEventHandler:

    @staticmethod
    def consume_user_profile_deleted(message: IEvent):
        user_id = message.data['user_id']
        
        try:
            deleted_count, details  = UserQuestActionCompletion.objects.filter(user_id=user_id).delete()
            logger.info(f"no of records deleted: {deleted_count}")
        except UserQuestActionCompletion.DoesNotExist:
            logger.error('error while deleting connect-hub data fro userId: %s',user_id)
