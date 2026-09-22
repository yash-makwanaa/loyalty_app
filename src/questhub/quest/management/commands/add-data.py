from django.core.management.base import BaseCommand
from django.db import transaction
import json
from quest.models import Campaign, Quest, ActionTemplate, QuestAction


class Command(BaseCommand):
    help = 'Load initial data from a JSON file into the database'

    def add_arguments(self, parser):
        parser.add_argument(
            'json_file', type=str, help='Path to the JSON file containing the initial data')

    @transaction.atomic
    def handle(self, *args, **options):
        json_file_path = options['json_file']
        with open(json_file_path, 'r') as file:
            data = json.load(file)

        campaigns_data = data.get('campaigns')
        action_templates_data = data.get('action_templates')

        action_templates = {}
        for template_data in action_templates_data:
            action_template, created = ActionTemplate.objects.get_or_create(
                action=template_data['action'],
                defaults={
                    'display_template': template_data['display_template'],
                    'icon': template_data['icon'],
                    'action_text': template_data['action_text'],
                    'completed_text': template_data['completed_text']
                }
            )
            action_templates[template_data['action']] = action_template

        for campaign_data in campaigns_data:
            campaign, created = Campaign.objects.get_or_create(
                name=campaign_data['name'],
                defaults={
                    'about': campaign_data['about'],
                    'logo': campaign_data['logo'],
                    'links': campaign_data['links']
                }
            )

            for quest_data in campaign_data['quests']:
                quest = Quest.objects.create(
                    campaign=campaign,
                    platform=quest_data['platform'],
                    handle=quest_data['handle'],
                    display_template=quest_data['display_template'],
                )
                for quest_action_data in quest_data['actions']:
                    action_template = action_templates[quest_action_data['action_template']]
                    QuestAction.objects.get_or_create(
                        quest=quest,
                        action_template=action_template,
                        target_id=quest_action_data['target_id'],
                        defaults={'points': quest_action_data['points']}
                    )

        self.stdout.write(self.style.SUCCESS(
            'Successfully loaded initial data from JSON file')
        )
