from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from django.conf import settings
from . import views

urlpatterns = [
    path("", views.ConnectionView.as_view(), name="connection_view"),
]

if(settings.ENABLE_PING):
    urlpatterns.append(path("ping/", views.PingView.as_view(), name="ping_view"))