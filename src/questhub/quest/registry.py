from .constants import Platforms

platform_registry = {}


def register_platform(param):
    def decorator(cls):
        platform_registry[param] = cls
        return cls
    return decorator


@register_platform(Platforms.TWITTER.value)
class Twitter:
    name = Platforms.TWITTER.value
    logo = 'https://logos.casho.co/twitter-icon.svg'
    banner_logo = 'https://logos.casho.co/twitter-banner-icon.svg'
