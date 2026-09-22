from django.urls import path
from django.conf import settings
from . import views

urlpatterns = [
    path("register/", views.UserRegisterView.as_view(), name="user_register"),
    path(
        "refresh-token/",
        views.CustomTokenRefreshView.as_view(),
        name="token_refresh"
    ),
    path("referral/", views.UserReferralView.as_view(), name="user_referral"),
    path("internal/auth-token/", views.InternalAuthTokenView.as_view(), name="internal_auth_token"),
    path("<uuid:user_id>/", views.UserProfileView.as_view(), name="user_profile"),
    path(
        "<uuid:user_id>/enable-notif/",
        views.EnableNotificationView.as_view(),
        name="user_notification"
    ),
    path("room/auth-token/", views.LivekitAuthTokenView.as_view(), name="livekit_auth_token"),
]

if (settings.ENABLE_PING):
    urlpatterns.append(
        path("ping/", views.PingView.as_view(), name="ping_view"))
