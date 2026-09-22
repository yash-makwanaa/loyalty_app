import uuid
from django.db import models
from .platform import platforms
from .constant import ConnectionState


class UserShadow(models.Model):
    id = models.UUIDField(null=False, blank=False, primary_key=True)
    user_display_name = models.CharField(
        max_length=255, null=False, blank=False
    )
    total_points = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.user_display_name


class UserConnection(models.Model):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4,
        editable=False, null=False, blank=False
    )
    account_id= models.UUIDField(
        editable=False, default=uuid.uuid4 , unique=True,
        null=False, blank=False
    )
    shadow_user = models.ForeignKey(
        to='connection.UserShadow', on_delete=models.CASCADE,
        null=False, blank=False, related_name="connections"
    )
    platform_key = models.CharField(max_length=255, null=False, blank=False)
    state = models.CharField(max_length=255, choices=[(
        state.key, state.display_name) for state in ConnectionState])
    created_at = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    last_deactivated = models.DateTimeField(null=True)
    last_activated = models.DateTimeField(null=True)
