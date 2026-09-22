import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter',
  standalone: true,
})
export class FilterPipe implements PipeTransform {
  transform(values: any[], searchKeyword: any): any {
    if (!values) return null;
    if (!searchKeyword) return values;
    return values.filter((value) =>
      JSON.stringify(value).toLowerCase().includes(searchKeyword.toLowerCase()),
    );
  }
}
