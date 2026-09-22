import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatValues',
  standalone: true,
})
export class FormatValuesPipe implements PipeTransform {
  transform(value: string | number): string {
    if (value === null || value === undefined) {
      return '';
    }

    let numberValue: number;

    if (typeof value === 'string') {
      const cleaned = value.replace(/[+\s%$,]/g, '');
      numberValue = parseFloat(cleaned);
      if (isNaN(numberValue)) {
        return value;
      }
    } else {
      numberValue = value;
    }

    return this.shortenNumber(numberValue);
  }

  private shortenNumber(value: number, decimals: number = 1): string {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';

    const suffixes = [
      { limit: 1_000_000_000_000, suffix: ' T' },
      { limit: 1_000_000_000, suffix: ' B' },
      { limit: 1_000_000, suffix: ' M' },
      { limit: 1_000, suffix: ' K' },
    ];

    for (const { limit, suffix } of suffixes) {
      if (abs >= limit) {
        return sign + (abs / limit).toFixed(decimals) + suffix;
      }
    }

    if (abs >= 1) {
      return sign + abs.toFixed(2);
    }

    if (value === 0) return '0';

    const str = abs.toFixed(20);
    const match = str.match(/^0\.(0*)(\d{1,2})/);

    if (match) {
      const leadingZeros = match[1].length;
      const sigDigits = match[2];

      if (leadingZeros > 4) {
        return sign + `0.0${this.getSubscript(leadingZeros)}${sigDigits}`;
      } else {
        return sign + `0.${'0'.repeat(leadingZeros)}${sigDigits}`;
      }
    }

    return sign + str;
  }

  private getSubscript(n: number): string {
    const subscriptDigits: Record<string, string> = {
      '0': '₀',
      '1': '₁',
      '2': '₂',
      '3': '₃',
      '4': '₄',
      '5': '₅',
      '6': '₆',
      '7': '₇',
      '8': '₈',
      '9': '₉',
    };
    return n
      .toString()
      .split('')
      .map((d) => subscriptDigits[d] || d)
      .join('');
  }
}
