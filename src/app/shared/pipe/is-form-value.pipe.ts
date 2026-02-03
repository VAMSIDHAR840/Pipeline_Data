import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'isFormValue',
  pure: true
})
export class IsFormValuePipe implements PipeTransform {

  transform(items: any): any {
    if (items) {
      const formValueKeys = Object.keys(items);
      const idx = formValueKeys.findIndex(key => items[key]);
      if (idx > -1) {
        return true
      } else {
        return false
      }
    } else {
      return false
    }
  }

}
