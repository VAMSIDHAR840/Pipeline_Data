import { Pipe, PipeTransform } from '@angular/core';
import { EtcUTCDatePipe } from './etcUtc-date.pipe';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { NumberDecimalPipe } from './number-decimal.pipe';
@Pipe({
  name: 'tableValue',
  pure: true
})
export class TableValuePipe implements PipeTransform {
  constructor(
    private etcUTCDate: EtcUTCDatePipe,
    private titlecasePipe: TitleCasePipe,
    private numberDecimal: NumberDecimalPipe,
    private datePipe: DatePipe,
  ) { }
  transform(row: any, column: any, dataArr?: any[]): any {
    const lang = navigator.language;
    if (lang === 'ar' && column.class === "text-left") {
      column.class = column.class === "text-left" ? 'text-right' : 'text-left'
    }
    let value = eval('row.' + column?.columnDef)
    if (column.format) {
      for (let item of Object.keys(column.format)) {
        switch (item) {
          case 'pipe':
            switch (column.format['pipe']) {
              case 'mediumDate':
                value = this.etcUTCDate.transform(value);
                break;
              default:
                value = this.datePipe.transform(value, column.format['pipe']);
                break;
            }
            break;
          case 'text':
            switch (column.format['text']) {
              case 'titlecase':
                value = this.titlecasePipe.transform(value);
                break;
              case 'decimalNum':
                value = this.numberDecimal.transform(value);
                break;
              default: break;
            }
            break;
          default:
            value
            break;
        }
      }
    } else if (column.img_value) {
      const rowValue = row[column.img_value.key]
      if (column.img_value.key === 'componentId' && dataArr && dataArr.length) {
        const comp = dataArr.find(e => e.componentId == rowValue)
        return comp?.componentUIMetaData?.icon
      } else {
        ''
      }
    }
    return value;
  }

}
