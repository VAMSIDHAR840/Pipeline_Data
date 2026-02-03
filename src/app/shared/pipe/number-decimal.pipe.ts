import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'numberDecimal'
})
export class NumberDecimalPipe implements PipeTransform {

  transform(value: any): unknown {
    if (typeof value === 'string') {
      value = parseFloat(value)
    }
    if (typeof value === 'number') {
      const roundedValue = Math.round(value * 1000) / 1000;
      return roundedValue % 1 === 0 ? roundedValue.toString() : roundedValue.toFixed(3);
    } else {
      return value
    }
  }
}
