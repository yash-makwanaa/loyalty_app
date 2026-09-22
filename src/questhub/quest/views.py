from kafka.config import Topics
from .models import ActionTemplate, Campaign, Quest, QuestAction, UserQuestActionCompletion
from shared.errors import BadRequestError
from shared.broker import IEvent, topics_registry
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Sum, Prefetch
from django.conf import settings
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from .registry import platform_registry


class CampaignView(APIView):
    permission_classes = ()

    @swagger_auto_schema(
        operation_description="Get a list of all companies",
        responses={200: openapi.Response(
            description="A list of companies",
            schema=openapi.Schema(
                type=openapi.TYPE_ARRAY,
                items=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'campaing_id': openapi.Schema(type=openapi.TYPE_STRING, description='Company ID'),
                        'name': openapi.Schema(type=openapi.TYPE_STRING, description='Company Name'),
                        'logo': openapi.Schema(type=openapi.TYPE_STRING, description='Company Logo URL', format=openapi.FORMAT_URI),
                        'quest_count': openapi.Schema(type=openapi.TYPE_INTEGER, description='Quest Count'),
                        'total': openapi.Schema(type=openapi.TYPE_INTEGER, description='Total Points'),
                    },
                ),
            ),
        )}
    )
    def get(self, request):
        campaigns = Campaign.objects.annotate(
            quest_count=Count('quests', distinct=True),
            total_points=Sum('quests__questaction__points')
        ).values('id', 'name', 'logo', 'quest_count', 'total_points')
        response = []
        for campaign in campaigns:
            response.append({
                'campaign_id': str(campaign['id']),
                'name': campaign['name'],
                'logo': campaign['logo'],
                'quest_count': campaign['quest_count'],
                'total_points': campaign['total_points']
            })
        return Response(response, status=200)


class CampaignQuestListView(APIView):

    @swagger_auto_schema(
        operation_description="Get a list of all companies",
        responses={
            200: openapi.Response(
                description="A list of companies",
                schema=openapi.Schema(
                    type=openapi.TYPE_ARRAY,
                    items=openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'campaign_id': openapi.Schema(type=openapi.TYPE_STRING, description='Company ID'),
                            'name': openapi.Schema(type=openapi.TYPE_STRING, description='Company Name'),
                            'about': openapi.Schema(type=openapi.TYPE_STRING, description='Company About'),
                            'logo': openapi.Schema(type=openapi.TYPE_STRING, description='Company Logo URL', format=openapi.FORMAT_URI),
                            'links': openapi.Schema(
                                type=openapi.TYPE_ARRAY,
                                items=openapi.Schema(type=openapi.TYPE_STRING),
                                description='List of links'
                            ),
                            'quests': openapi.Schema(
                                type=openapi.TYPE_ARRAY,
                                items=openapi.Schema(
                                    type=openapi.TYPE_OBJECT,
                                    properties={
                                        'quest_id': openapi.Schema(type=openapi.TYPE_STRING, description='Company Quest ID'),
                                        'points': openapi.Schema(type=openapi.TYPE_INTEGER, description='Quest Points'),
                                        'img': openapi.Schema(type=openapi.TYPE_STRING, description='Quest Image URL', format=openapi.FORMAT_URI),
                                        'quest_display_text': openapi.Schema(type=openapi.TYPE_STRING, description='Quest Info'),
                                        'quest_completed': openapi.Schema(type=openapi.TYPE_STRING, description='Quest Status'),
                                        'handle': openapi.Schema(type=openapi.TYPE_STRING, description='Quest Handle'),
                                    },
                                ),
                                description='List of quests'
                            ),
                            'total_points': openapi.Schema(type=openapi.TYPE_INTEGER, description='Total Points'),
                            'earned_points': openapi.Schema(type=openapi.TYPE_INTEGER, description='Earned Points'),
                        },
                    ),
                ),
            )
        }
    )
    def get(self, request):
        stateless_user_object = request.user
        campaign_id = request.query_params.get('campaign_id')
        if not campaign_id:
            raise BadRequestError(
                'Missing required query parameter: campaign_id')
        try:
            campaign = Campaign.objects.get(id=campaign_id)
        except Campaign.DoesNotExist:
            raise BadRequestError('Campaign does not exist')

        quests = Quest.objects.filter(campaign__id=campaign_id).annotate(
            action_count=Count('actions'),
            total_points=Sum('questaction__points')
        ).values('id', 'platform', 'handle', 'display_template', 'total_points', 'action_count')
        if not quests:
            raise BadRequestError('quests not found')

        quest_ids = []
        for quest in quests:
            display_template = quest['display_template']
            handle = quest['handle']
            updated_display_template = display_template.replace(
                '${handle}', handle)
            quest['display_text'] = updated_display_template
            quest_ids.append(quest['id'])

        user_completed_actions = UserQuestActionCompletion.objects.filter(
            user_id=stateless_user_object.user_id,
            quest_action__quest_id__in=quest_ids
        ).values(
            'quest_action__quest_id'
        ).annotate(
            completed_action_count=Count('id'),
            total_points=Sum('quest_action__points')
        )
        user_completed_actions_dict = {}
        earned_points = 0
        total_points = 0
        for user_completed_action in user_completed_actions:
            quest_id = str(user_completed_action['quest_action__quest_id'])
            user_completed_actions_dict[quest_id] = user_completed_action
            earned_points += user_completed_action['total_points']

        response_quests = []
        for quest in quests:
            quest_id_str = str(quest['id'])
            total_points += quest['total_points']
            platform_class = platform_registry[quest['platform']]
            quest_data = {
                'quest_id': quest_id_str,
                'points': quest['total_points'],
                'img': platform_class.logo if platform_class else None,
                'quest_display_text': quest['display_text'],
                'platform': platform_class.name if platform_class else None,
                'handle': quest['handle'],
                'total_tasks': quest['action_count'],
            }
            if quest_id_str in user_completed_actions_dict:
                quest_data['completed_tasks'] = user_completed_actions_dict[quest_id_str]['completed_action_count']
            response_quests.append(quest_data)

        response = {
            'campaign_id': str(campaign.id),
            'name': campaign.name,
            'about': campaign.about,
            'logo': campaign.logo,
            'links': campaign.links,
            'quests': response_quests,
            'total_points': total_points,
            'earned_points': earned_points
        }

        return Response(response, status=200)


class QuestView(APIView):
    @ swagger_auto_schema(
        responses={
            200: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'quest_id': openapi.Schema(type=openapi.TYPE_STRING),
                    'banner_asset': openapi.Schema(type=openapi.TYPE_STRING),
                    'quest_display_text': openapi.Schema(type=openapi.TYPE_STRING),
                    'handle': openapi.Schema(type=openapi.TYPE_STRING),
                    'actions': openapi.Schema(
                        type=openapi.TYPE_ARRAY,
                        items=openapi.Schema(
                            type=openapi.TYPE_OBJECT,
                            properties={
                                'action_id': openapi.Schema(type=openapi.TYPE_STRING, description='Step Text'),
                                'action_text': openapi.Schema(type=openapi.TYPE_STRING, description='Step lookup'),
                                'completed_text': openapi.Schema(type=openapi.TYPE_STRING, description='Action text'),
                                'text': openapi.Schema(type=openapi.TYPE_STRING, description='completed text'),
                                'completed': openapi.Schema(type=openapi.TYPE_BOOLEAN, description='completed text'),
                            },
                        ),
                        description='List of quests'
                    ),
                    'platform': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                        }
                    )
                }
            ),
        },
    )
    def get(self, request, quest_id):
        try:
            stateless_user_object = request.user
            quest_actions = QuestAction.objects.filter(quest_id=quest_id).select_related('action_template', 'quest').prefetch_related(
                Prefetch('user_quest_action_completions', queryset=UserQuestActionCompletion.objects.filter(
                    user_id=stateless_user_object.user_id))
            )

            response = {
                'quest_id': quest_id,
                'quest_display_text': quest_actions[0].quest.display_template.replace('${handle}', quest_actions[0].quest.handle),
                'handle': quest_actions[0].quest.handle,
                'banner_asset': platform_registry[quest_actions[0].quest.platform].banner_logo
            }
            actions_data = []

            for quest_action in quest_actions:
                actions_data.append({
                    'quest_action_id': quest_action.id,
                    'action_text': quest_action.action_template.action_text,
                    'completed_text': quest_action.action_template.completed_text,
                    'icon': quest_action.action_template.icon,
                    'action_display_text': quest_action.action_template.display_template.replace('${handle}', quest_actions[0].quest.handle),
                    'points': quest_action.points,
                    'completed': quest_action.user_quest_action_completions.exists()
                })

            response.update({
                'actions': actions_data
            })

            return Response(response, status=200)

        except Quest.DoesNotExist:
            raise BadRequestError('Company quest does not exist.')


class UserQuestActionView(APIView):

    @swagger_auto_schema(
        manual_parameters=[
            openapi.Parameter('company_quest_id', openapi.IN_QUERY,
                              type=openapi.TYPE_STRING, description='company quest id'),
        ],
        responses={
            200: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'user_quest_id': openapi.Schema(type=openapi.TYPE_STRING),
                }
            ),
        },
    )
    def post(self, request):
        stateless_user_object = request.user
        quest_action_id = request.query_params.get('quest_action_id')
        try:
            quest_action_id = request.data['quest_action_id']
        except KeyError as e:
            raise BadRequestError(f"Missing Required Fields {e}")
        tracker_id = request.headers['X-Request-Id']
        try:
            quest_action = QuestAction.objects.filter(id=quest_action_id).select_related(
                'quest__campaign', 'action_template').prefetch_related(
                Prefetch('user_quest_action_completions', queryset=UserQuestActionCompletion.objects.filter(
                    user_id=stateless_user_object.user_id))
            ).first()
        except QuestAction.DoesNotExist:
            raise BadRequestError('Specified quest action does not exists')

        if quest_action.user_quest_action_completions.exists():
            raise BadRequestError('Action already completed')

        event_object = IEvent(
            topics_registry[Topics.QUEST.value].produce_user_quest_action_started(),
            {
                'user_id': stateless_user_object.user_id,
                'quest_action_id': quest_action_id,
                'quest_id': str(quest_action.quest.id),
                'campaign_id': str(quest_action.quest.campaign.id),
                'platform': quest_action.quest.platform,
                'target': quest_action.target_id,
                'action': quest_action.action_template.action,
                'tracker_id': tracker_id,
                'points': quest_action.points,
            }
        )
        settings.KAFKA_PRODUCER_INSTANCE.send_message(
            Topics.QUEST.value,
            event_object
        )
        response = {
            'message': 'ok'
        }
        return Response(response)


class PingView(APIView):
    permission_classes = ()

    def get(self, request):
        response = {
            "message": "ok"
        }
        return Response(response, status=200)
