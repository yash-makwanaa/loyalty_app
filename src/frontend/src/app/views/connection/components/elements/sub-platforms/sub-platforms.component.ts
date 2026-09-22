import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { PlatformItem } from 'src/app/core/interfaces/platform';

@Component({
    selector: 'app-sub-platforms',
    templateUrl: './sub-platforms.component.html',
    styleUrls: ['./sub-platforms.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, MatIcon]
})
export class SubPlatformsComponent {
  @Input() platformItem?: PlatformItem;
}
