import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardDataService {

  constructor() { }

  private nodeSubject = new BehaviorSubject<any>(null);
  selectedNode = this.nodeSubject.asObservable();

  setDashboardData(data: any) {
    this.nodeSubject.next(data);
  }

  private refreshSubject = new BehaviorSubject<boolean>(false);
  refreshNode = this.refreshSubject.asObservable();

  setRefreshData(data: any) {
    this.refreshSubject.next(data);
  }

  private dateFilterSubject = new BehaviorSubject<any>(null);
  dateFilter = this.dateFilterSubject.asObservable();

  setDateFilter(data: any) {
    this.dateFilterSubject.next(data);
  }
}
