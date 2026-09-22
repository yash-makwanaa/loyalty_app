from django.shortcuts import render
from rest_framework.response import Response
from rest_framework.views import APIView
from .utils import sorted_by_order
from .platform import platforms
from .constant import Category, ConnectionState, Label
from django.db import models
from .models import UserShadow, UserConnection
from django.conf import settings
# Create your views here.


class ConnectionView(APIView):
    def get(self, request):
        country = request.user.user_info['country_code']
        stateless_user_object = request.user
        ordered_categories = sorted_by_order(list(Category))
        ordered_labels = sorted_by_order(list(Label))

        platforms_data = {}
        available_platforms = []
        for platform in platforms:
            if ((not settings.IS_GEO_SENSITIVE) or (platform.geo_sensitive and country == 'IN') or not platform.geo_sensitive):
                platforms_data[platform.key] = {
                    "platform_key": platform.key,
                    "background_color": platform.background_color,
                    "is_active": platform.is_active,
                    "icon": platform.icon,
                    "display_name": platform.display_name,
                    "template_variables": platform.template_variables,
                    "description": platform.description,
                    "data_page_description": platform.data_page_description,
                    "states": {key: display_name for key, display_name in platform.states.items()},
                    "connection_type": platform.connection_type.value,
                    "order": platform.order,
                    "bonus_points": platform.bonus_points,
                    'has_insights': platform.has_insights,
                    "active_bonus": platform.active_bonus,
                }
                available_platforms.append(platform)
        qs = UserShadow.objects.filter(id=stateless_user_object.user_id).prefetch_related(
            models.Prefetch(
                'connections',
                queryset=UserConnection.objects.all(),
                to_attr='connection_values'
            )
        )
        user_orm = qs.first()
        if user_orm:
            user_info = {
                'display_name': user_orm.user_display_name,
                'connections': {}
            }
            connections_by_platform = {}
            for connection in user_orm.connection_values:
                platform_key = connection.platform_key
                if platform_key not in connections_by_platform:
                    connections_by_platform[platform_key] = []
                connections_by_platform[platform_key].append({
                    "account_id": connection.account_id,
                    "state": connection.state,
                    "last_activated": connection.last_activated,
                    "last_updated": connection.last_updated
                })
            for platform_key, user_connections in connections_by_platform.items():
                if any(conn['state'] == ConnectionState.IN_PROCESS.key for conn in user_connections):
                    state = ConnectionState.IN_PROCESS.key
                elif any(conn['state'] != ConnectionState.VIEW.key for conn in user_connections):
                    state = ConnectionState.ACTION.key
                else:
                    state = ConnectionState.VIEW.key
                latest_last_updated = max(
                    conn["last_updated"] for conn in user_connections)
                connected_accounts = []
                for conn in user_connections:
                    connected_accounts.append({
                        "account_id": conn["account_id"],
                        "state": conn["state"],
                        "last_activated": conn["last_activated"],
                        "last_updated": conn["last_updated"],
                    })
                user_info['connections'][platform_key] = {
                    "state": state,
                    "last_updated": latest_last_updated,
                    'accounts': connected_accounts,
                    "active_bonus": platforms_data[platform_key]["active_bonus"]
                }

        for platform_key in platforms_data.keys():
            if platform_key not in user_info['connections']:
                user_info['connections'][platform_key] = {
                    "state": ConnectionState.DEFAULT.key,
                    "last_updated": None,
                    "last_activated": None,
                    "accounts": [],
                    "active_bonus": platforms_data[platform_key]["active_bonus"]
                }

        response = {
            "categories": [
                {
                    "display_name": category.display_name,
                    "icon": category.icon,
                    "order": category.order,
                    "platforms": sorted(
                        [platforms_data[platform.key]
                            for platform in available_platforms if platform.category == category],
                        key=lambda x: x['order']
                    )
                }
                for category in ordered_categories
            ],
            "labels": [
                {
                    "display_name": label.display_name,
                    "icon": label.icon,
                    "order": label.order,
                    "platforms": sorted(
                        [platforms_data[platform.key]
                            for platform in available_platforms if getattr(platform, label.key)],
                        key=lambda x: x['order']
                    )
                }
                for label in ordered_labels
            ],
            "user_info": user_info,
            "login_bonus": settings.DAILY_LOGIN_BONUS,
        }
        return Response(response, status=200)


class PingView(APIView):
    authentication_classes = ()

    def get(self, request):
        response = {
            "message": "ok"
        }
        return Response(response, status=200)
