import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Quest } from 'src/app/core/interfaces/quest';

@Component({
    selector: 'app-quests-card',
    templateUrl: './quests-card.component.html',
    styleUrls: ['./quests-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class QuestsCardComponent {
  @Input({ required: true }) quest?: Quest;

  questCompleted(): boolean {
    return this.quest?.completedTasks === this.quest?.totalTasks;
  }
}
