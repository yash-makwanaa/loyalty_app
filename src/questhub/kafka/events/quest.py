import logging
from quest.models import UserEvent
from shared.broker import IEvent, register_topic
from kafka.config import Topics

logger = logging.getLogger("questhub_app")


@register_topic(Topics.QUEST.value)
class QuestEventHandler:

    @staticmethod
    def produce_user_quest_action_started():
        return "USER_QUEST_ACTION_STARTED"

    @staticmethod
    def consume_user_quest_action_started(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)