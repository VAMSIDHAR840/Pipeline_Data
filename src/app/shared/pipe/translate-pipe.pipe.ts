import { Pipe, PipeTransform } from '@angular/core';
import { TranslateServiceService } from '../../core/services/translate-service/translate-service.service';
@Pipe({
  name: 'BDBtranslate',
})
export class TranslatePipePipe implements PipeTransform {
  constructor(private BDBtranslate: TranslateServiceService
  ) { }
  transform(value: any): any {
  const tempValue = value?.split('.');
  try {
    let result;
    for (let val = 0; val < tempValue.length; val++) {
      if (typeof result === 'undefined') {
        result = this.BDBtranslate.langDataObj[tempValue[val]];
      } else {
        result = result?.[tempValue[val]];
      }
      if (result === undefined || result === null) {
        break;
      }
    }
    return result ?? tempValue[tempValue.length - 1];
  } catch (e) {
    return tempValue?.[tempValue.length - 1] || value;
    }
  }

}