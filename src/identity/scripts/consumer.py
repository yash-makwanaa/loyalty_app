import os
import sys
from django.core.management import execute_from_command_line

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "_identity.settings")


def main():
    sys.argv = ["manage.py", "consumer"]
    execute_from_command_line(sys.argv)
