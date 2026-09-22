from enum import Enum

class Platforms(Enum):
    TWITTER = "twitter"
    DISCORD = "discord"

ACTION_CHOICES = [
        ('twitter:follow', 'Twitter:Follow'),
        ('twitter:like', 'Twitter:Like'),
        ('twitter:retweet', 'Twitter:Retweet'),
]

PLATORMS_CHOICES = [
    ('twitter', 'Twitter' ),
    ('discord', 'Discord' ),
]