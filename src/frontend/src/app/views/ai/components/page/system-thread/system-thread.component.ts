import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';

@Component({
    selector: 'app-system-thread',
    imports: [HeaderComponent],
    templateUrl: './system-thread.component.html',
    styleUrl: './system-thread.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SystemThreadComponent {}
