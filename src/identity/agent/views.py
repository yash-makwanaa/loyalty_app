import logging
import uuid
import jwt
from rest_framework.response import Response
from rest_framework.views import APIView
from shared.errors import BadRequestError
from agent.models import Agent

logger = logging.getLogger('identity_app')


def validate_user_id(user_id, user):
    try:
        user_id = uuid.UUID(user_id)
        if user_id != uuid.UUID(user.user_id):
            raise BadRequestError('Invalid user_id')
        return user_id
    except ValueError:
        raise BadRequestError('Invalid user_id')


class UserAgentView(APIView):
    def post(self, request, identifier):
        stateless_user_object = request.user
        request_id = request.headers['X-Request-Id']
        user_id = validate_user_id(identifier, stateless_user_object)
        stateless_user_object = request.user
        try:
            name = request.data['name']
            description = request.data['description']
            system_prompt = request.data['system_prompt']
            capabilities = request.data['capabilities']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError(f"Missing Required Fields: {e}")
        agent, created = Agent.objects.get_or_create(
            user_id=str(user_id),
            name=name,
            description=description,
            system_prompt=system_prompt,
            capabilities=capabilities
        )
        response = {
            "id": str(agent.id),
            "user_id": str(agent.user_id),
            "name": agent.name,
            "description": agent.description,
            "system_prompt": agent.system_prompt,
            "capabilities": agent.capabilities,
            "created_at": agent.created_at,
            "created": created
        }
        return Response(response, status=200)

    def get(self, request, identifier):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user
        offset = int(request.query_params.get('offset', 0))
        limit = int(request.query_params.get('limit', 10))
        if identifier == 'global':
            agents_qs = Agent.objects.all()
        else:
            user_id = validate_user_id(identifier, stateless_user_object)
            agents_qs = Agent.objects.filter(user_id=user_id)
        agents_qs = agents_qs.select_related('user').order_by('-created_at').values(
            'id',
            'user_id',
            'user__first_name',
            'name',
            'description',
            'system_prompt',
            'capabilities',
            'created_at',
        )
        total_count = agents_qs.count()
        agents = agents_qs[offset:offset + limit]

        response_data = [
            {'username': agent.pop('user__first_name'), **agent}
            for agent in agents
        ]
        response = {
            'total_count': total_count,
            'agents': response_data
        }
        return Response(response, status=200)
