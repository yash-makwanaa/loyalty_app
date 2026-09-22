import logging
import os
from langgraph_sdk import get_client
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from user.models import User, UserEvent
from asgiref.sync import async_to_sync

logger = logging.getLogger("identity_app")


@register_topic(Topics.USER.value)
class UserEventHandler:

    @staticmethod
    def produce_user_registered():
        return 'USER_REGISTERED'

    @staticmethod
    def produce_user_profile_updated():
        return 'USER_PROFILE_UPDATED'

    @staticmethod
    def produce_user_sign_out():
        return 'USER_SIGN_OUT'

    @staticmethod
    def produce_user_profile_deleted():
        return 'USER_PROFILE_DELETED'

    @staticmethod
    def produce_user_enable_notification():
        return 'USER_ENABLE_NOTIFICATION'

    @staticmethod
    def consume_user_enable_notification(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)
        logger.info("Message received by handler: %s", message.data)

    @staticmethod
    def consume_user_sign_out(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)
        logger.info("Message received by handler: %s", message.data)

    @staticmethod
    def consume_user_registered(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)
        logger.info("Message received by handler: %s", message.data)

    @staticmethod
    def consume_user_profile_updated(message: IEvent):
        params = {
            'event_type': message.event_type,
            'user_id': message.data['user_id'],
            'payload': message.data,
            'tracker_id': message.data['tracker_id']
        }
        UserEvent.objects.create(**params)
        try:
            user_id = message.data['user_id']
            access_token = message.data['access_token']
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                logger.error("User not found for ID: %s", user_id)
                return

            if not user.lg_sys_thread_id:
                langgraph_client = get_client(
                    url=os.environ.get("LANGGRAPH_API_URL", ''),
                    headers={"Authorization": access_token}
                )
                try:
                    thread = async_to_sync(langgraph_client.threads.create)(
                        thread_id=str(user.id)
                    )
                    user.lg_sys_thread_id = thread['thread_id']
                    user.save()
                except Exception as e:
                    logger.error("Failed to create LangGraph thread for user: %s", user_id)
        except Exception as e:
            logger.error("Unhandled error in consume_user_profile_updated")
