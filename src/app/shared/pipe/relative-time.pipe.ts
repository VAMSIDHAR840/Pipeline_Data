import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'relativeTime'
})
export class RelativeTimePipe implements PipeTransform {

  transform(value: string | Date): string {
    const now = new Date().getTime();
    const past = new Date(value).getTime();
    const secondsPast = (now - past) / 1000;

    if (secondsPast < 60) {
      return `${Math.round(secondsPast)} sec ago`;
    } else if (secondsPast < 3600) {
      return `${Math.round(secondsPast / 60)} min ago`;
    } else if (secondsPast < 86400) {
      return `${Math.round(secondsPast / 3600)} hours ago`;
    } else if (secondsPast < 2592000) {
      return `${Math.round(secondsPast / 86400)} days ago`;
    } else if (secondsPast < 31104000) {
      return `${Math.round(secondsPast / 2592000)} months ago`;
    } else {
      return `${Math.round(secondsPast / 31104000)} years ago`;
    }
  }

}
