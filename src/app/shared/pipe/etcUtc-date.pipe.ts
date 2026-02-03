import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
    name: 'etcUTCDate',
    pure: true
})
export class EtcUTCDatePipe implements PipeTransform {
    map = { 'Asia/Calcutta': 'IST' };
    constructor(private datePipe: DatePipe) { }
    transform(value: any, pattern: string = 'mediumDate'): string | null {
        if (!value) {
            return '';
        }
        value = value.replace(/ *\[[^)]*\] */g, "");
        const result = this.datePipe.transform(value, pattern);
        return result;
    }
}
