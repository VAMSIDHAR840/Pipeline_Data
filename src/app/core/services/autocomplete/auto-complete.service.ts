import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AutoCompleteService {
  private metadata$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([])
  constructor() { }

  setMetaData(data: any[]): void {
    this.metadata$.next(data)
  }
  getMetaData(): Observable<any[]> {
    return this.metadata$.asObservable()
  }
}
