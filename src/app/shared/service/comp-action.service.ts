import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable({
  providedIn: 'root'
})
export class CompActionService {
  private routeSource = new BehaviorSubject<any>(null);
  private searchList = new BehaviorSubject<string>('');
  private searchReset = new BehaviorSubject<boolean>(false);
  private btnActionChange = new BehaviorSubject<number>(0);
  public btnAction: Observable<number> = this.btnActionChange.asObservable();
  public route = this.routeSource.asObservable();
  public search = this.searchList.asObservable();
  public resetSearch = this.searchReset.asObservable();
   constructor(private http : HttpRequestService){}

  setData(data: any) {
    this.routeSource.next(data);
  }

  getGlobalSearch(filterValue: string):any{
     return this.http.invoke({
      method:"POST",
      path: "bizviz/pluginService",
      body:  {"filter": filterValue},
      consumerName: 'DATALINEAGE',
      serviceName: 'globalCatalogSearch',
      spacekey: window.sessionStorage.getItem('bvz_spacekey'),
      byPassPlugin:true
    });
  }

  logout(): any {
    let authInfo = JSON.parse(sessionStorage.getItem('bvz_authInfo'))
    const reqBody = {
      userid: authInfo.user.id,
      token: authInfo.authToken,
    };
    return this.http.invoke({
      method:"POST",
      path: "/auth/logout",
      body: reqBody,
    });
  }

  setrBtnAction(data: any) {
    this.btnActionChange.next(data);
  }

  setSearch(data: string) {
    this.searchList.next(data);
  }

  resetSearchField(data: boolean) {
    this.searchReset.next(data);
  }
}
