import logging
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from shared.broker import IEvent, topics_registry
from shared.errors import DatabaseConnectionError
from rest_framework.decorators import permission_classes
from kafka.config import Topics

logger = logging.getLogger("identity_app")

urlpatterns = [
    # path('', include('user.urls'))
]
