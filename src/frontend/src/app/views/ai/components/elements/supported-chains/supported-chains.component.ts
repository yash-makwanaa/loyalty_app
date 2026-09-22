import { CommonModule, NgFor } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';

@Component({
  selector: 'app-supported-chains',
  imports: [CommonModule],
  templateUrl: './supported-chains.component.html',
  styleUrl: './supported-chains.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportedChainsComponent implements OnInit {
  private _chainRegistryService = inject(ChainRegistryService);

  chains: ChainConfig[] = [];
  leftChains: ChainConfig[] = [];
  rightChains: ChainConfig[] = [];

  ngOnInit(): void {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;

    this.chains = Object.values(map);
    this.leftChains = this.chains.slice(0, 5);
    this.rightChains = this.chains.slice(5);
  }
}
