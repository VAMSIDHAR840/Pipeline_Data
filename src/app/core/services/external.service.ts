import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExternalService {
  private NodePools$: BehaviorSubject<any> = new BehaviorSubject(null);
  constructor() { }

  
  setNodePool(Data: any): void {
    this.NodePools$.next(Data);
  }
  getNodePool(): Observable<any> {
    return this.NodePools$.asObservable();
  }
}
