import uuid
from django.db import models
from django.utils import timezone
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.core.validators import RegexValidator
# Create your models here.

phone_regex = RegexValidator(
    regex=r'^\+?1?\d{9,15}$',
    message="Phone number must be entered in the format: '+999999999'. "
    "Up to 15 digits allowed."
)


class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_staff', True)
        return self.create_user(email, password, **extra_fields)


class UserEvent(models.Model):
    event_type = models.CharField(max_length=100, null=False, blank=False)
    user = models.ForeignKey(
        to='user.User', on_delete=models.CASCADE,
        null=False, blank=False, related_name="events"
    )
    payload = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    tracker_id = models.CharField(max_length=200, null=False, blank=False)


class User(AbstractBaseUser, PermissionsMixin):
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
        ('N', 'Prefer Not to Say'),
    ]

    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4,
        editable=False, null=False, blank=False
    )
    first_name = models.CharField(max_length=150, null=True, blank=True)
    last_name = models.CharField(max_length=150, null=True, blank=True)
    email = models.EmailField(unique=True, null=True, blank=True)
    phone_number = models.CharField(
        validators=[phone_regex], max_length=15,
        null=True, blank=True, unique=True
    )
    phone_country_code = models.CharField(max_length=10, null=True, blank=True)
    iso_code = models.CharField(max_length=10, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_login = models.DateTimeField(default=timezone.now)
    date_of_birth = models.DateField(null=True, blank=True)
    postal_code = models.CharField(max_length=10, null=True, blank=True)
    # langgraph thread id of user for system internal use
    lg_sys_thread_id = models.CharField(max_length=100, null=True, blank=True)
    gender = models.CharField(
        max_length=1, choices=GENDER_CHOICES, null=True, blank=True)
    is_profile_created = models.BooleanField(default=False)

    objects = CustomUserManager()
    is_staff = models.BooleanField(default=False)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def __str__(self) -> str:
        return " - ".join([str(self.first_name), str(self.id)])


class UserReferral(models.Model):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4,
        editable=False, null=False, blank=False
    )
    user = models.OneToOneField(
        'user.User', on_delete=models.CASCADE, null=False, blank=False
    )
    referral_code = models.CharField(
        max_length=20, unique=True, null=False, blank=False
    )
    referral_used = models.ForeignKey(
        'self', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='referred_users'
    )
    total_referral_points = models.IntegerField(default=0)

    def __str__(self):
        return self.referral_code


class Device(models.Model):
    PLATFORM_CHOICES = [
        ('andriod', 'Android'),
        ('iOS', 'IOS'),
        ('web', 'Web')
    ]

    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4,
        editable=False, null=False, blank=False
    )
    user = models.ForeignKey(
        'user.User', on_delete=models.CASCADE, null=False, blank=False
    )
    fcm_token = models.CharField(max_length=200, null=True, blank=True)
    device_identifier = models.CharField(
        max_length=200, null=False, blank=False, unique=True
    )
    name = models.CharField(max_length=100, null=True, blank=True)
    model = models.CharField(max_length=100, null=False, blank=False)
    platform = models.CharField(
        max_length=20, choices=PLATFORM_CHOICES, null=False, blank=False
    )
    operating_system = models.CharField(
        max_length=100, null=False, blank=False
    )
    manufacturer = models.CharField(max_length=100, null=False, blank=False)
    language_code = models.CharField(max_length=100, null=False, blank=False)
    carrier = models.CharField(max_length=100, null=True, blank=True)

