import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { PolyPositionsComponent } from "../poly-positions/poly-positions.component";
import { PolyOpenOrdersComponent } from "../poly-open-orders/poly-open-orders.component";
import { PolyHistoryComponent } from "../poly-history/poly-history.component";

@Component({
  selector: 'app-polymarket-orders',
  imports: [HeaderComponent, CommonModule, PolyPositionsComponent, PolyOpenOrdersComponent, PolyHistoryComponent],
  templateUrl: './polymarket-orders.component.html',
  styleUrl: './polymarket-orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolymarketOrdersComponent {
  private _ref = inject(ChangeDetectorRef);
  tabs: string[] = ['Positions', 'Reedemable', 'History'];
  activeTab: string = 'Positions';

  setTab(tab: string) {
    this.activeTab = tab;
    this._ref.markForCheck();
  }

  ngOnInit() {
    this.setTab('Positions');
    this._ref.markForCheck();
  }
}
