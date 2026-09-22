import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { CommonModule } from '@angular/common';
import { Clipboard } from '@angular/cdk/clipboard';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { TokenInfo, WhaleAlertsService } from '../../../services/whale-alerts.service';
import { AppState } from '@capacitor/app';
import { ActionsSubject, Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ofType } from '@ngrx/effects';
import { createThread, createThreadSuccess } from '../../../state/thread.actions';
import { LangEvent } from 'src/app/core/interfaces/user';
import { v4 as uuidv4 } from 'uuid';
import { ResearchTokenService } from '../../../services/research-token.service';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { ExchangeService } from '../../../services/exchange.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { QuickBuyBottomSheetComponent, QuickBuyData } from '../../elements/quick-buy-bottom-sheet/quick-buy-bottom-sheet.component';
@Component({
  selector: 'app-token-description',
  standalone: true,
  imports: [HeaderComponent, CommonModule, FormatValuesPipe],
  templateUrl: './token-description.component.html',
  styleUrl: './token-description.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokenDescriptionComponent implements OnInit {
  private _clipboard = inject(Clipboard);
  private _ref = inject(ChangeDetectorRef);
  private _whaleAlertsService = inject(WhaleAlertsService);
  private _route = inject(ActivatedRoute);
  private _sanitizer = inject(DomSanitizer);
  private _store = inject(Store<AppState>);
  private _actionsSubject = inject(ActionsSubject);
  private _createThreadSubscription?: Subscription;
  private _researchTokenService = inject(ResearchTokenService);
  private _chainRegistryService = inject(ChainRegistryService);
  private _exchangeService = inject(ExchangeService);
  private _snackBar = inject(MatSnackBar);
  private _bottomSheet = inject(MatBottomSheet);
  chains: ChainConfig[] = [];
  private _router = inject(Router);
  showCopiedText: boolean = false;
  tokenInfo!: TokenInfo;
  chain!: string;
  tokenTicker!: string;
  tokenAddress!: string;
  name!: string;
  showFullDescription: boolean = false;
  toggleDescription(): void {
    this.showFullDescription = !this.showFullDescription;
  }

  copyAddress(address: string) {
    const textCopied = this._clipboard.copy(address);
    if (textCopied) {
      this.showCopiedText = true;
    }
    setTimeout(() => {
      this.showCopiedText = false;
      this._ref.detectChanges();
    }, 1000);
  }

  ngOnInit(): void {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;
    this.chains = Object.values(map);
    this._route.queryParams.subscribe((params) => {
      this.chain = params['chain'];
      this.name = params['name'];
      this.tokenTicker = params['tokenTicker'];
      this.tokenAddress = params['tokenAddress'];

      if (this.chain && this.tokenTicker && this.tokenAddress) {
        this._whaleAlertsService
          .getTokenInfo(this.chain, this.tokenTicker, this.tokenAddress)
          .subscribe({
            next: (data) => {
              this.tokenInfo = data;
              this._ref.markForCheck();
            },
          });
      }
    });
  }

  formatAddress(address: string): string {
    if (!address) return '';
    const start = address.slice(0, 10);
    const end = address.slice(-10);
    return `${start}.....${end}`;
  }

  //Trade token
  tradeToken(): void {
    // Navigate to Swap with query params to prefill tokens
    const chain = (this.chain || '').toLowerCase();
    const mapping: Record<string, { symbol: string; decimals: number }> = {
      solana: { symbol: 'SOL', decimals: 9 },
      ethereum: { symbol: 'ETH', decimals: 18 },
      base: { symbol: 'ETH', decimals: 18 },
      arbitrum: { symbol: 'ETH', decimals: 18 },
      polygon: { symbol: 'MATIC', decimals: 18 },
      bsc: { symbol: 'BNB', decimals: 18 },
    };
    const native = mapping[chain] || { symbol: 'SOL', decimals: 9 };

    // Native token address differs on SVM vs EVM chains
    const nativeAddress = chain === 'solana'
      ? '11111111111111111111111111111111' // SOL native address used by backend/LiFi
      : '0x0000000000000000000000000000000000000000';

    const queryParams = {
      fromChain: chain, // Use lowercase chain name
      fromTokenSymbol: native.symbol,
      fromTokenName: native.symbol,
      fromTokenAddress: nativeAddress,
      fromTokenDecimals: native.decimals,

      toChain: chain, // Use lowercase chain name
      toTokenSymbol: this.tokenInfo.symbol,
      toTokenName: this.tokenInfo.name || this.tokenInfo.symbol,
      toTokenAddress: this.tokenInfo.address,
      toTokenDecimals: 9,
      toTokenLogo: this.tokenInfo.logo, // Pass the token logo from the trade page
    };

    console.log('Navigating to swap with params:', queryParams);
    console.log('Token info:', this.tokenInfo);
    console.log('Chain:', this.chain);

    this._router.navigate(['ai'], { queryParams });
  }

  // Quick buy using bottom sheet
  quickBuy(): void {
    const quickBuyData: QuickBuyData = {
      tokenTicker: this.tokenTicker,
      tokenAddress: this.tokenAddress,
      chain: this.chain,
      tokenName: this.tokenInfo?.name || this.name,
    };

    this._bottomSheet.open(QuickBuyBottomSheetComponent, {
      data: quickBuyData,
      panelClass: 'bottom-sheet-fit-content',
    });
  }

  //Generate token report
  generateTokenReport(): void {
    const chainName = Object.values(this.chains).find(
      (config) => config.birdeye?.toLowerCase() === this.chain?.toLowerCase(),
    );
    const researchData = {
      tokenName: this.tokenInfo.name,
      tokenTicker: this.tokenTicker,
      tokenAddress: this.tokenAddress,
      chain: chainName?.birdeye || this.chain,
    };

    this._researchTokenService.generateResearch(researchData).subscribe(() => {
      this._router.navigate(['/ai/research-token']);
    });
  }

  get chartUrl(): string {
    const config = this.chains.find((c) => c.birdeye === this.chain);
    const chainName = config?.birdeye;
    const safeUrl = this._sanitizer.bypassSecurityTrustResourceUrl(
      `https://birdeye.so/tv-widget/${this.tokenAddress}?chain=${chainName}&viewMode=pair&chartInterval=15&chartType=CANDLE&chartTimezone=Asia%2FSingapore&theme=dark`,
    );
    return safeUrl as string;
  }

  get shouldShowReadMore(): boolean {
    return !!this.tokenInfo?.description && this.tokenInfo.description.length > 50;
  }
}
