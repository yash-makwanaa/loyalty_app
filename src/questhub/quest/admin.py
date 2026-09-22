from django.contrib import admin
from .models import ActionTemplate, Campaign, Quest, UserQuestActionCompletion, QuestAction, UserEvent
# Register your models here.
admin.site.register(ActionTemplate)
admin.site.register(Campaign)
admin.site.register(Quest)
admin.site.register(UserQuestActionCompletion)
admin.site.register(UserEvent)
admin.site.register(QuestAction)
