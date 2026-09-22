import uuid
from django.db import models
from django_cryptography.fields import encrypt


class UserWallet(models.Model):
    id = models.UUIDField(
        null=False, blank=False,
        primary_key=True, default=uuid.uuid4
    )
    user_id = models.UUIDField(null=False, blank=False, unique=True)
    wallet_type = models.CharField(null=False, blank=False, max_length=10)
    private_key = encrypt(models.TextField(null=False, blank=False))
    public_address = models.TextField(null=False, blank=False, unique=True)
    hl_wallet_private_key = encrypt(models.TextField(null=True, blank=True))
    hl_wallet_created_at = models.DateTimeField(auto_now_add=True)
