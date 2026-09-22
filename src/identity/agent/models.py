import uuid
from django.db import models
from django.contrib.postgres.fields import ArrayField

# Create your models here.
class Agent(models.Model):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4,
        editable=False, null=False, blank=False
    )
    user = models.ForeignKey(
        'user.User', on_delete=models.CASCADE, null=False, blank=False
    )
    name = models.CharField(max_length=100, null=False, blank=False)
    description = models.TextField(null=False, blank=False)
    system_prompt = models.TextField(null=False, blank=False)
    capabilities = ArrayField(models.CharField(max_length=50), blank=False, default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'name'], name='unique_user_agent_name')
        ]