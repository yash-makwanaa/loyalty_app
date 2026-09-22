import ipaddress
import string
import random

from shared.errors import BadRequestError
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken


def generate_referral_code(length=8):
    characters = string.ascii_letters + string.digits
    return ''.join(random.choice(characters) for _ in range(length))


def perform_request_checks(headers):
    internal_secret_key = headers.get("X-Internal-Secret")
    if internal_secret_key != settings.INTERNAL_SERVICE_SECRET_KEY:
        raise BadRequestError("Invalid Secret Key")


def generate_auth_tokens(user_id: str,  country_code: str, timezone: str, phone_number: str, device_id: str):
    token = RefreshToken()
    token['user_id'] = user_id
    token['user_info'] = {
        'phone_number': phone_number,
        'country_code': country_code,
        'timezone': timezone,
        'device_id': device_id
    }
    return {
        'access_token': str(token.access_token),
        'refresh_token': str(token)
    }
