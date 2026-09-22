from django.urls import path
from django.conf import settings
from . import views

urlpatterns = [
    path("campaigns/", views.CampaignView.as_view(), name="campaign_view"),
    path("quests/", views.CampaignQuestListView.as_view(), name="campaign_quest_list_view"),
    path("quests/<uuid:quest_id>/", views.QuestView.as_view(),
         name="quest_view"),
    path("user-quest/", views.UserQuestActionView.as_view(), name="user_quest_view"),
]

if (settings.ENABLE_PING):
    urlpatterns.append(
        path("ping/", views.PingView.as_view(), name="ping_view"))
