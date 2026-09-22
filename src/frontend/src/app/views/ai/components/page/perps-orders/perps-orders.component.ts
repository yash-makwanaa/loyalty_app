import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { OrdersComponent } from '../orders/orders.component';
import { OrderHistoryComponent } from '../order-history/order-history.component';
import { PerpsPositionComponent } from '../perps-position/perps-position.component';
import { SpotBalancesComponent } from '../spot-balances/spot-balances.component';

@Component({
  selector: 'app-perps-orders',
  standalone: true,
  imports: [
    HeaderComponent,
    CommonModule,
    OrdersComponent,
    OrderHistoryComponent,
    PerpsPositionComponent,
    SpotBalancesComponent,
  ],
  templateUrl: './perps-orders.component.html',
  styleUrls: ['./perps-orders.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerpsOrdersComponent {
  tabs: string[] = ['Balances', 'Open Orders', 'Positions', 'Order History'];
  selectedTab = 'Balances';

  ngOnInit() {
    this.selectTab(this.selectedTab);
  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
  }
}
