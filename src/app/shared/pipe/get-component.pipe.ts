import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'getComponent',
  pure: true
})
export class GetComponentPipe implements PipeTransform {

  transform(value: string, systemComponents: any[], type: string): unknown {
    if (systemComponents && systemComponents.length > 0) {
      const comp = systemComponents.find(item => item.componentId === value);
      if (type === 'icon') {
        if (comp && comp['componentUIMetaData']) {
          return comp['componentUIMetaData'].icon;
        } else {
          return 'assets/svg/components/Output.svg';
        }
      } else if (type === 'name' && comp) {
        return comp.name
      }
    }
  }

}
