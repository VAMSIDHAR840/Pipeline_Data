import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MonitorServiceService {

  constructor() { }
  private SelectedComponent = new BehaviorSubject<any>(null);
  public getSelectedComponent = this.SelectedComponent.asObservable();
  setSelectedComponent(data: any) {
    this.SelectedComponent.next(data);
  }

  private SelectedInstance = new BehaviorSubject<any>(null);
  public getSelectedInstance = this.SelectedInstance.asObservable();
  setSelectedInstance(data: any) {
    this.SelectedInstance.next(data);
  }
  private drawerState = new BehaviorSubject<boolean>(false);
  public getDrawerState = this.drawerState.asObservable();
  setDrawerState(isOpen: boolean) {
    this.drawerState.next(isOpen);
  }

  private SelectedJobInstance = new BehaviorSubject<any>(null);
  public getSelectedJobInstance = this.SelectedJobInstance.asObservable();
  setSelectedJobInstance(data: any) {
    this.SelectedJobInstance.next(data);
  }
}
