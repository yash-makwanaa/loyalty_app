from datetime import datetime
import logging
from shared.broker import IEvent, register_topic, topics_registry
from kafka.config import Topics
from connection.models import UserConnection
from connection.platform import platforms
from django.conf import settings

logger = logging.getLogger("connecthub_app")


@register_topic(Topics.SCHEDULER.value)
class SchedulerEventHandler:

    @staticmethod
    def consume_evaluate_active_bonus(message: IEvent):
        tracker_id = message.data['tracker_id']
        platforms_data = {}
        for platform in platforms:
            platforms_data[platform.key] = {
                "hasBonus": platform.hasBonus, 
                "active_bonus":platform.active_bonus
            }

        connections_with_view_state = UserConnection.objects.filter(state='view')
        update_data = []
        for connection in connections_with_view_state:
            if(platforms_data[connection.platform_key]['hasBonus']):
                points = platforms_data[connection.platform_key]['active_bonus']    
                update_data.append({
                    'connection': connection.platform_key,
                    'points': points,
                    'user_id': str(connection.shadow_user_id),
                    'account_id': str(connection.account_id)
                })

        event_object = IEvent(
            topics_registry[Topics.CONNECT_HUB.value].produce_credit_active_bonus(),
            {
                'update_data' : update_data,
                'tracker_id': tracker_id
            }
        )
        settings.KAFKA_PRODUCER_INSTANCE.send_message(
            Topics.CONNECT_HUB.value,
            event_object
        )