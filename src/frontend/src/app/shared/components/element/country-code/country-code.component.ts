import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import CountryCodeList from '../../../../../assets/json/country-codes.json';
import { FilterPipe } from '../../../pipes/filter.pipe';

@Component({
    selector: 'app-country-code',
    templateUrl: './country-code.component.html',
    styleUrls: ['./country-code.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, FormsModule, FilterPipe]
})
export class CountryCodeComponent {
  search?: string;
  private _bottomsheet = inject(MatBottomSheetRef<CountryCodeComponent>);
  private _analyticsService = inject(AnalyticsService);
  constructor() {}

  countryList = CountryCodeList;
  closeBottomSheet(country?: any) {
    if (country)
      this._analyticsService.log('selected_country', {
        country_name: country.name,
        country_dial_code: country.dial_code,
        country_code: country.code,
      });
    else this._analyticsService.log('country_bottomsheet_closed');
    this._bottomsheet.dismiss(country);
  }
}
