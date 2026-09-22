import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'app-wallet-loader',
    templateUrl: './wallet-loader.component.html',
    styleUrl: './wallet-loader.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class WalletLoaderComponent {}
