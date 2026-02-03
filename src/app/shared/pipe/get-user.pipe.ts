import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'getUser',
  pure: true
})
export class GetUserPipe implements PipeTransform {

  transform(value: any, users: any[]): any {
    const sessionAuthInfo = JSON.parse(sessionStorage.getItem('bvz_authInfo'));
    const sessionUser = sessionAuthInfo?.user;
    if (value && users.length > 0) {
      const user = users.find(user => user.id.toString() === value.toString())
      if (user) {
        return user;
      } else if (sessionUser?.id == value.toString()) {
        return sessionUser;
      } else {
        return ''
      }
    } else {
      return '';
    }
  }

}
