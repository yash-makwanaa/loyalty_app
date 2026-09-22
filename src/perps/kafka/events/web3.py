import logging
from shared.broker import IEvent, register_topic
from kafka.config import Topics
from ..utils import decrypt
from hyper_liquid.models import UserWallet
from django.utils import timezone
from services.exchange import HyperliquidDex

logger = logging.getLogger("perps_app")


@register_topic(Topics.WEB3.value)
class Web3EventHandler:

    @staticmethod
    def consume_user_wallet_generated(message: IEvent):
        user_id = message.data['user_id']
        wallets = message.data['wallets']
        hl_wallet_private_key = None
        for wallet in wallets:
            if wallet['chain'] == 'EVM':
                private_key = decrypt(wallet['private_key'])
                try:
                    hl_wallet_private_key = HyperliquidDex.generate_wallet(
                        private_key=private_key)
                except Exception as e:
                    logger.error(f"Error creating hyperliquid wallet {e}")
                UserWallet.objects.update_or_create(
                    user_id=user_id,
                    wallet_type=wallet['chain'],
                    defaults={
                        "private_key": private_key,
                        "public_address": wallet['public_address'],
                        "hl_wallet_private_key": hl_wallet_private_key,
                        "hl_wallet_created_at": timezone.now(),
                    }
                )
