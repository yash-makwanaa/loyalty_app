from django.urls import path
from django.conf import settings
from . import views

urlpatterns = [
    path("<str:identifier>/", views.UserAgentView.as_view(), name="user_agents"),
]
