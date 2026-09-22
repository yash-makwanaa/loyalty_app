from django.conf import settings
import logging
import base64
import requests
import json

logger = logging.getLogger("questhub_app")


class AblyMessageData:
    def __init__(self, user_id: str, event_type: str, campaign_id: str, quest_id: str, quest_action_id: str):
        self.user_id = user_id
        self.event_type = event_type
        self.campaign_id = campaign_id
        self.quest_id = quest_id
        self.quest_action_id = quest_action_id


def publish_message_to_ably(message_data: AblyMessageData):
    base64_api_key = base64.b64encode(
        settings.ABLY_API_KEY.encode('utf-8')).decode('utf-8')
    url = f'https://rest.ably.io/channels/{message_data.user_id}/messages'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Basic {base64_api_key}'
    }
    data = {
        'name': settings.SERVICE_NAME,
        'data': {
            'type': message_data.event_type,
            'campaign_id': message_data.campaign_id,
            'quest_id': message_data.quest_id,
            'quest_action_id': message_data.quest_action_id,
        }
    }
    response = requests.post(
        url, headers=headers, data=json.dumps(data))
    if response.status_code == 201:
        logger.info(f'message send to ably {data}')
        return response
    else:
        logger.info(f'failed to message send to ably')
        raise Exception(response.status_code, response.text)
