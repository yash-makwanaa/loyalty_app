import logging
from quest.models import UserQuestActionCompletion
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from quest.models import UserEvent
from quest.ably import publish_message_to_ably, AblyMessageData

logger = logging.getLogger("questhub_app")


@register_topic(Topics.TWITTER_CONNECTION.value)
class TwitterConnectionEventHandler:

    @staticmethod
    def consume_user_quest_action_inprogress(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)

    @staticmethod
    def consume_user_quest_action_completed(message: IEvent):
        quest_action_id = message.data['quest_action_id']
        user_id = message.data['user_id']
        try:
            params = {
                'event_type': message.event_type,
                'user_id': user_id,
                'payload': message.data,
                'tracker_id': message.data['tracker_id']
            }
            UserQuestActionCompletion.objects.create(
                user_id=user_id,
                quest_action_id=quest_action_id,
            )
        except Exception as error:
            logger.error(
                'error while adding user_quest_action_completion to completed')
        try:
            message_data = AblyMessageData(
                user_id=user_id,
                event_type=message.event_type,
                campaign_id=message.data['campaign_id'],
                quest_id=message.data['quest_id'],
                quest_action_id=message.data['quest_action_id']
            )
            publish_message_to_ably(message_data=message_data)
        except Exception as error:
            logger.error('Error while publishing message to ably')
        UserEvent.objects.create(**params)

    @staticmethod
    def consume_user_quest_action_failed(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        try:
            message_data = AblyMessageData(
                user_id=message.data['user_id'],
                event_type=message.event_type,
                campaign_id=message.data['campaign_id'],
                quest_id=message.data['quest_id'],
                quest_action_id=message.data['quest_action_id']
            )
            publish_message_to_ably(message_data=message_data)
        except Exception as error:
            logger.err('Error while publishing message to ably')
        UserEvent.objects.create(**params)
