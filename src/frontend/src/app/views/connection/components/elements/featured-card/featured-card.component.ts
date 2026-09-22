import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Platform } from 'src/app/core/interfaces/platform';

@Component({
    selector: 'app-featured-card',
    templateUrl: './featured-card.component.html',
    styleUrls: ['./featured-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class FeaturedCardComponent {
  @Input() platform?: Platform;
  @Input() featuredIcon?: string;
  @Output() onSetUpClicked = new EventEmitter<Platform>();
  @Output() onViewDataClicked = new EventEmitter<Platform>();
  loading: boolean = true;

  onLoad() {
    this.loading = false;
  }

  setUpClicked() {
    this.onSetUpClicked.emit(this.platform);
  }

  viewDataClicked() {
    this.onViewDataClicked.emit(this.platform);
  }

  cardClicked() {
    if (this.platform?.connection_state?.key?.toLowerCase() === 'default') {
      this.setUpClicked();
    } else if (this.platform?.connection_state?.key?.toLowerCase() === 'view') {
      this.viewDataClicked();
    } else if (this.platform?.connection_state?.key?.toLowerCase() === 'action') {
      this.viewDataClicked();
    } else {
      return;
    }
  }
}
