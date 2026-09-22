import logging
from django.urls import path
from django.http import JsonResponse
from rest_framework.decorators import permission_classes


logger = logging.getLogger("perp_app")


@permission_classes([])
def message(request):
    logger.info("Request ID {0}".format(request.headers['X-Request-Id']))
    return JsonResponse({"message": "perps V1"}, status=200)

urlpatterns = [
    path("ping/", message),
]
