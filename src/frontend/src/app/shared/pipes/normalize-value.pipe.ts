import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'normalizeValue',
  standalone: true,
})
export class NormalizeValuePipe implements PipeTransform {
  transform<T = string>(value?: string[] | string): T[] {
    if (!value) return [];
    if (Array.isArray(value)) return value as T[];
    try {
      return JSON.parse(value) as T[];
    } catch {
      return [value as T];
    }
  }
}
