from django.contrib import admin
from .models import UserShadow, UserConnection
# Register your models here.
admin.site.register(UserShadow)
admin.site.register(UserConnection)
