import logging
from django.core.management.base import BaseCommand
from shared.broker.kafka import KafkaConsumer
from django.conf import settings
from kafka.config import Topics

logger = logging.getLogger("questhub_consumer")


class Command(BaseCommand):
    help = "Starts the Kafka consumer"

    def handle(self, *args, **options):
        consumer = KafkaConsumer(
            settings.KAFKA_BROKER, "questhub_consumer_group")
        try:
            consumer.subscribe(
                [
                    Topics.TWITTER_CONNECTION.value,
                    Topics.QUEST.value,
                    Topics.USER.value
                ]
            )
        finally:
            consumer.close()
