import logging
from django.core.management.base import BaseCommand
from shared.broker.kafka import KafkaConsumer
from django.conf import settings
from kafka.config import Topics

logger = logging.getLogger("identity_consumer")


class Command(BaseCommand):
    help = "Starts the Kafka consumer"

    def handle(self, *args, **options):
        consumer = KafkaConsumer(
            settings.KAFKA_BROKER, "identity_consumer_group")
        try:
            consumer.subscribe([Topics.USER.value])
        finally:
            consumer.close()
