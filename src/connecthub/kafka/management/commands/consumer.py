import logging
from django.core.management.base import BaseCommand
from shared.broker.kafka import KafkaConsumer
from django.conf import settings
from kafka.config import Topics

logger = logging.getLogger("connecthub_consumer")


class Command(BaseCommand):
    help = "Starts the Kafka consumer"

    def handle(self, *args, **options):
        consumer = KafkaConsumer(
            settings.KAFKA_BROKER, "connecthub_consumer_group")
        try:
            consumer.subscribe(
                [
                    Topics.USER.value,
                    Topics.AMAZON_CONNECTION.value,
                    Topics.GMAIL_CONNECTION.value,
                    Topics.FLIPKART_CONNECTION.value,
                    Topics.TWITTER_CONNECTION.value,
                    Topics.DISCORD_CONNECTION.value,
                    Topics.STEAM_CONNECTION.value,
                    Topics.NETFLIX_CONNECTION.value,
                    Topics.SCHEDULER.value,
                    Topics.TAKEOUT.value
                ]
            )
        finally:
            consumer.close()
