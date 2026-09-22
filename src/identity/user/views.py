import logging
from urllib import request
import uuid
import phonenumbers
import jwt
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from django.db.models import Count
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from rest_framework_simplejwt.settings import api_settings
from rest_framework.views import APIView
from firebase_admin import auth, exceptions as firebase_exceptions
from shared.errors import BadRequestError
from shared.utils import DotDict
from user.models import User, Device, UserReferral
from user.utils import generate_referral_code, perform_request_checks, generate_auth_tokens
from shared.broker import IEvent, topics_registry
from kafka.config import Topics
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from langgraph_sdk import get_client
from asgiref.sync import async_to_sync
from livekit import api
import requests

logger = logging.getLogger('identity_app')


class UserRegisterView(APIView):
    authentication_classes = ()

    @swagger_auto_schema(
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                'id_token': openapi.Schema(type=openapi.TYPE_STRING),
                'device': openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        "fcm_token": openapi.Schema(type=openapi.TYPE_STRING),
                        "name": openapi.Schema(type=openapi.TYPE_STRING),
                        "model": openapi.Schema(type=openapi.TYPE_STRING),
                        "platform": openapi.Schema(type=openapi.TYPE_STRING),
                        "operating_system": openapi.Schema(type=openapi.TYPE_STRING),
                        "manufacturer": openapi.Schema(type=openapi.TYPE_STRING),
                        "language_code": openapi.Schema(type=openapi.TYPE_STRING),
                        "carrier": openapi.Schema(type=openapi.TYPE_STRING),
                    })
            },
            required=['id_token', 'device'],
        ),
        responses={
            200: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'access_token': openapi.Schema(type=openapi.TYPE_STRING),
                    'refresh_token': openapi.Schema(type=openapi.TYPE_STRING),
                    'created': openapi.Schema(type=openapi.TYPE_BOOLEAN),
                    'user_id': openapi.Schema(type=openapi.TYPE_STRING),
                }
            ),
        },
    )
    def post(self, request):
        request_id = request.headers['X-Request-Id']
        try:
            id_token = request.data['id_token']
            country_code = request.data['country_code']
            user_timezone = request.data['timezone']
            device = request.data['device']
            device_info = {}
            device_info['device_identifier'] = device['device_identifier']
            device_info['name'] = device['name']
            device_info['model'] = device['model']
            device_info['platform'] = device['platform']
            device_info['operating_system'] = device['operating_system']
            device_info['manufacturer'] = device['manufacturer']
            device_info['language_code'] = device['language_code']
            device_info['carrier'] = device['carrier']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError("Missing Required Fields")

        try:
            decoded_token = auth.verify_id_token(id_token)
        except firebase_exceptions.FirebaseError as e:
            logger.error(f"Firebase token verification failed: {str(e)}")
            logger.error(f"Token length: {len(id_token) if id_token else 0}")
            raise BadRequestError(f"Invalid ID Token: {str(e)}")

        firebase_info = DotDict(decoded_token['firebase'])

        if (firebase_info.sign_in_provider == 'phone'):
            phone_number = firebase_info.identities.phone[0]
            try:
                phone_number_parser = phonenumbers.parse(phone_number, None)
            except:
                raise BadRequestError("Invalid Phone Number")
            params = {
                'phone_number': phone_number,
                'phone_country_code': phone_number_parser.country_code,
            }
        # elif (firebase_info.sign_in_provider == 'google.com'):
        #     params = {
        #         'email': firebase_info.identities.email[0],
        #     }
        else:
            raise BadRequestError("Invalid Sign In Provider")
        token_user_info_params = {**params}
        token_user_info_params.update({'country_code': country_code})
        user, created = User.objects.get_or_create(**params)
        is_profile_created = True if user.is_profile_created else False
        token_user_info_params.update({'user_id': str(user.id)})
        event_data = params.update(
            {
                'user_id': str(user.id),
                'tracker_id': request_id,
                'is_profile_created': is_profile_created,
            }
        ) or params
        event_data['id_token'] = id_token
        event_data['phone_number'] = phone_number
        event_object = IEvent(
            topics_registry[Topics.USER.value].produce_user_registered(),
            event_data
        )
        settings.KAFKA_PRODUCER_INSTANCE.send_message(
            Topics.USER.value,
            event_object,
        )

        user.last_login = timezone.now()
        user.save()

        device, device_created = Device.objects.get_or_create(
            device_identifier=device_info['device_identifier'],
            user=user,
            defaults={**device_info}
        )

        tokens = generate_auth_tokens(user_id=str(user.id), country_code=country_code,
                                      timezone=user_timezone, phone_number=phone_number, device_id=str(device.id))

        logger.info(f"user access token: {tokens['access_token']}")
        response = {
            'access_token': tokens['access_token'],
            'refresh_token': tokens['refresh_token'],
            'is_profile_created': is_profile_created,
            'user_id': str(user.id),
        }
        response_code = 201 if created else 200
        return Response(data=response, status=response_code)


class UserProfileView(APIView):
    @swagger_auto_schema(
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                'first_name': openapi.Schema(type=openapi.TYPE_STRING),
                'last_name': openapi.Schema(type=openapi.TYPE_STRING),
                'date_of_birth': openapi.Schema(type=openapi.TYPE_STRING, description='format YYYY-MM-DD'),
                'postal_code': openapi.Schema(type=openapi.TYPE_STRING),
                'gender': openapi.Schema(type=openapi.TYPE_STRING, description='Only first letter in capital'),
            },
            required=['id_token'],
        ), responses={200: 'OK'},
    )
    def post(self, request, user_id):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user

        if (stateless_user_object.user_id != str(user_id)):
            raise BadRequestError("UserID Mismatch")

        referral_used = request.data.get('referral_used', None)
        date_string = request.data.get("date_of_birth", None)
        gender = request.data.get("gender", None)
        last_name = request.data.get('last_name', None)
        postal_code = request.data.get('postal_code', None)
        iso_code = request.data.get('iso_code', None)
        try:
            params = {
                "first_name": request.data['first_name'],
                "is_profile_created": True,
            }
        except KeyError as e:
            raise BadRequestError("Missing Required Fields")
        params.update({
            "gender": gender,
            "date_of_birth": date_string,
            "last_name": last_name,
            "postal_code": postal_code,
        })
        new_referral_code = generate_referral_code()
        try:
            url = "https://api2.branch.io/v1/url"
            payload = {
                "data": {"referral_code": new_referral_code},
                "alias": new_referral_code,
                "branch_key": settings.BRANCH_KEY
            }
            headers = {
                "accept": "application/json",
                "content-type": "application/json"
            }
            requests.post(url, json=payload, headers=headers)
        except:
            raise BadRequestError('Error while creating referral link.')
        User.objects.filter(id=user_id).update(**params)
        referral_params = {
            'user_id': str(user_id),
            'referral_code': new_referral_code,
        }
        if referral_used:
            try:
                referral_used_orm = UserReferral.objects.get(
                    referral_code=referral_used
                )
                referral_params.update(
                    {'referral_used_id': str(referral_used_orm.id)}
                )
                params.update(
                    {
                        'referrer_user_id': str(referral_used_orm.user_id),
                        'reward_points': settings.REFERRAL_BONUS
                    }
                )
            except UserReferral.DoesNotExist:
                logger.error(f"Invalid Referral Code: {referral_used}")
        UserReferral.objects.create(
            **referral_params
        )
        event_object = IEvent(
            topics_registry[Topics.USER.value].produce_user_profile_updated(),
            params.update(
                {
                    'user_id': str(user_id),
                    'access_token': request.headers.get('Authorization'),
                    'tracker_id': request_id,
                    **referral_params
                }
            ) or params
        )
        settings.KAFKA_PRODUCER_INSTANCE.send_message(
            Topics.USER.value,
            event_object
        )
        response = {
            'is_profile_created': params['is_profile_created'],
            'user_id': str(user_id),
            'first_name': params.get('first_name'),  # Include first_name in response
        }
        return Response(data=response, status=200)

    def get(self, request, user_id):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user

        if (stateless_user_object.user_id != str(user_id)):
            raise BadRequestError("UserID Mismatch")

        try:
            user = User.objects.filter(id=str(user_id)).values(
                'first_name', 'last_name',
                'date_of_birth', 'postal_code',
                'gender', 'iso_code',
                'phone_number', 'phone_country_code',
                'email'
            ).get()
            return Response(data=user, status=200)
        except User.DoesNotExist:
            raise BadRequestError("User Not Found")

    def put(self, request, user_id):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user
        if (stateless_user_object.user_id != str(user_id)):
            raise BadRequestError("UserID Mismatch")

        try:
            device = Device.objects.filter(
                id=stateless_user_object.user_info['device_id']
            ).get()
            fcm_token = device.fcm_token
            device.delete()
            event_object = IEvent(
                topics_registry[Topics.USER.value].produce_user_sign_out(),
                {
                    'user_id': str(user_id),
                    'tracker_id': request_id,
                    'fcm_token': fcm_token,
                }
            )
            settings.KAFKA_PRODUCER_INSTANCE.send_message(
                Topics.USER.value,
                event_object
            )
            return Response(status=200)
        except Device.DoesNotExist:
            raise BadRequestError("Device Not Found")

    def delete(self, request, user_id):
        request_id = request.headers.get('X-Request-Id')
        stateless_user_object = request.user

        if stateless_user_object.user_id != str(user_id):
            raise BadRequestError("UserID Mismatch")

        try:
            user = User.objects.get(id=user_id)
            devices = Device.objects.filter(user=user, fcm_token__isnull=False)
            fcm_tokens = list(devices.values_list('fcm_token', flat=True))
            user.delete()

            event_object = IEvent(
                topics_registry[Topics.USER.value].produce_user_profile_deleted(),
                {
                    'user_id': str(user_id),
                    'fcm_tokens': fcm_tokens,
                    'tracker_id': request_id,
                }
            )
            settings.KAFKA_PRODUCER_INSTANCE.send_message(
                Topics.USER.value,
                event_object
            )

            return Response(status=200)

        except User.DoesNotExist:
            raise BadRequestError("User Not Found")


class UserReferralView(APIView):
    def get(self, request):
        stateless_user_object = request.user
        user_id = stateless_user_object.user_id
        user_referral_with_count = UserReferral.objects.filter(user_id=user_id).annotate(
            referral_used_count=Count('referred_users')
        ).first()
        response = {
            'referral_link': None,
            'referral_used_count': 0,
            'points_per_referral': settings.REFERRAL_BONUS,
        }
        if user_referral_with_count:
            response['referral_link'] = settings.DEEP_LINK_BASE_URL \
                + '/' + user_referral_with_count.referral_code
            response['referral_used_count'] = user_referral_with_count.referral_used_count
        return Response(data=response, status=200)


class CustomTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        request_id = request.headers['X-Request-Id']
        refresh_token = request.data.get("refresh", None)
        try:
            response = super().post(request, *args, **kwargs)
            return response

        except (InvalidToken, TokenError) as e:
            payload = self.decode_refresh_token(refresh_token)
            self.handle_device_sign_out(payload, request_id)
            raise InvalidToken('Token invalid', 401)

    def decode_refresh_token(self, refresh_token):
        try:
            return jwt.decode(
                refresh_token,
                api_settings.SIGNING_KEY,
                algorithms=[api_settings.ALGORITHM],
                options={"verify_exp": False}
            )
        except (InvalidToken, TokenError) as e:
            print("Error decoding token:", str(e))
            raise InvalidToken('Invalid token', 401) from e

    def handle_device_sign_out(self, payload, request_id):
        device_id = payload['user_info']['device_id']
        device = Device.objects.filter(id=device_id).first()
        if device:
            event_object = IEvent(
                topics_registry[Topics.USER.value].produce_user_sign_out(),
                {
                    'user_id': payload['user_id'],
                    'tracker_id': request_id,
                    'fcm_token': device.fcm_token,
                }
            )
            settings.KAFKA_PRODUCER_INSTANCE.send_message(
                Topics.USER.value, event_object)
            device.delete()


class EnableNotificationView(APIView):

    def post(self, request, user_id):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user
        device_id = stateless_user_object.user_info['device_id']
        if stateless_user_object.user_id != str(user_id):
            raise BadRequestError("UserID Mismatch")

        try:
            fcm_token = request.data['fcm_token']
        except KeyError as e:
            raise BadRequestError('missing FCM token')

        Device.objects.filter(id=device_id).update(fcm_token=fcm_token)
        event_object = IEvent(
            topics_registry[Topics.USER.value].produce_user_enable_notification(),
            {
                'user_id': stateless_user_object.user_id,
                'tracker_id': request_id,
                'fcm_token': fcm_token,
            }
        )
        settings.KAFKA_PRODUCER_INSTANCE.send_message(
            Topics.USER.value,
            event_object
        )
        response = {
            "message": "ok"
        }
        return Response(response, status=200)


class PingView(APIView):
    authentication_classes = ()

    def get(self, request):
        response = {
            "message": "ok"
        }
        return Response(response, status=200)


class InternalAuthTokenView(APIView):
    authentication_classes = ()

    def post(self, request):
        try:
            user_id = request.data['user_id']
            country_code = request.data['country_code']
            timezone = request.data['timezone']
            device_id = request.data['device_id']
        except KeyError as e:
            logger.error(f"Missing Required Fields: {e}")
            raise BadRequestError("Missing Required Fields")
        perform_request_checks(request.headers)

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise BadRequestError("User Not Found")

        thread_id = user.lg_sys_thread_id

        tokens = generate_auth_tokens(
            user_id=str(user.id), country_code=str(country_code),
            timezone=str(timezone), phone_number=user.phone_number,
            device_id=str(device_id)
        )

        access_token = tokens['access_token']

        if not thread_id:
            langgraph_client = get_client(
                url=settings.LANGGRAPH_API_URL,
                headers={"Authorization": f"Bearer {access_token}"}
            )
            thread = async_to_sync(langgraph_client.threads.create)(
                thread_id=str(user_id))

            thread_id = thread['thread_id']
            user.lg_sys_thread_id = thread_id
            user.save()

        response = {
            'access_token': access_token,
            'thread_id': thread_id,
        }
        return Response(response, status=200)


class LivekitAuthTokenView(APIView):

    def get(self, request):
        request_id = request.headers['X-Request-Id']
        stateless_user_object = request.user
        token = api.AccessToken(
            settings.LIVEKIT_API_KEY,
            settings.LIVEKIT_API_SECRET
        ).with_identity(stateless_user_object.user_id) \
            .with_metadata(request.headers.get('Authorization').split(' ')[1]) \
            .with_ttl(timedelta(hours=1)) \
            .with_grants(api.VideoGrants(
                room_join=True,
                room=str(uuid.uuid4()),
            ))
        response = {
            "room_access_token": token.to_jwt()
        }
        return Response(response, status=200)
