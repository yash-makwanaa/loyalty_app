import uuid
from django.db import models
from .constants import ACTION_CHOICES


class Campaign(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, null=False,
                            blank=False, unique=True)
    about = models.TextField(null=False, blank=False)
    logo = models.URLField(null=False, blank=False)
    links = models.JSONField(null=False, blank=False)
    # links=[
    #         {'icon': 'https://logos.casho.co/twitter-icon.svg', 'url': 'https://x.com/datalayerxyz'},
    #     ]

    def __str__(self) -> str:
        return self.name


class ActionTemplate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    icon = models.URLField(null=False, blank=False)
    action_text = models.CharField(max_length=255, null=False, blank=False)
    completed_text = models.CharField(max_length=255, null=False, blank=False)
    display_template = models.CharField(
        max_length=255, null=False, blank=False)
    action = models.CharField(
        max_length=255, null=False, blank=False, unique=True, choices=ACTION_CHOICES)

    # display_template="Like ${handle}`s post on Twitter",

    def __str__(self) -> str:
        return self.action


class Quest(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actions = models.ManyToManyField(
        ActionTemplate, through='QuestAction', related_name='quests')
    campaign = models.ForeignKey(
        Campaign, on_delete=models.CASCADE, null=False, blank=False, related_name='quests')
    display_template = models.CharField(
        max_length=255, null=False, blank=False)
    platform = models.CharField(max_length=255, null=False, blank=False)
    handle = models.CharField(max_length=255, null=False, blank=False)

    def __str__(self) -> str:
        return self.display_template


class QuestAction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    quest = models.ForeignKey(Quest, on_delete=models.CASCADE)
    action_template = models.ForeignKey(
        ActionTemplate, on_delete=models.CASCADE)
    points = models.IntegerField(null=False, blank=False)
    target_id = models.CharField(max_length=255, null=False, blank=False)

    class Meta:
        unique_together = ('quest_id', 'action_template_id')


class UserQuestActionCompletion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(null=False, blank=False)
    quest_action = models.ForeignKey(
        QuestAction, on_delete=models.CASCADE, related_name='user_quest_action_completions')
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user_id', 'quest_action_id')


class UserEvent(models.Model):
    event_type = models.CharField(max_length=100, null=False, blank=False)
    user_id = models.UUIDField(null=False, blank=False)
    payload = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    tracker_id = models.CharField(max_length=200, null=False, blank=False)
