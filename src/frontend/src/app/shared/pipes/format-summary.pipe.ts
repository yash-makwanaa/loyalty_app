import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatSummary',
})
export class FormatSummaryPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value.replace(/#+/g, '').replace(/\/\/+/g, '').replace(/\*\*/g, '');
  }
}
