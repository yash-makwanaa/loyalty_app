import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { Country } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import CountryCodeList from '../../../../../../assets/json/country-codes.json';

@Component({
    selector: 'app-personal-details',
    templateUrl: './personal-details.component.html',
    styleUrls: ['./personal-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        HeaderComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatAutocompleteModule,
        MatDatepickerModule,
    ]
})
export class PersonalDetailsComponent implements OnInit {
  private _formBuilder = inject(FormBuilder);
  private _store = inject(Store<AppState>);
  countryList: Country[] = CountryCodeList;
  filteredCountries: Country[] = this.countryList;
  today: Date = new Date();

  personalDetailsFormGroup: FormGroup = this._formBuilder.group({
    firstName: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    lastName: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    gender: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    dob: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    country: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    zip: new FormControl<string | null>({ value: '', disabled: true }, [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  displayCountryName(country: Country): string {
    return country && country.name ? country.name : '';
  }

  ngOnInit(): void {
    this._store.select(getUser).subscribe((user) => {
      const selectedCountry = this.countryList.find(
        (country) => country.dial_code == user.country?.dial_code,
      );
      this.personalDetailsFormGroup.get('firstName')?.patchValue(user.first_name);
      this.personalDetailsFormGroup.get('lastName')?.patchValue(user.last_name);
      this.personalDetailsFormGroup.get('gender')?.patchValue(user.gender);
      this.personalDetailsFormGroup.get('dob')?.patchValue(user.date_of_birth);
      this.personalDetailsFormGroup.get('country')?.patchValue(selectedCountry);
      this.personalDetailsFormGroup.get('zip')?.patchValue(user.postal_code);
    });
  }
}
