from django.apps import AppConfig


class QuestsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'quest'
    
    def ready(self):
        import quest.registry