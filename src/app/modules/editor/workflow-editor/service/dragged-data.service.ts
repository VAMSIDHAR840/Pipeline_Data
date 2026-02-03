import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DraggedDataService {
  private dataSubject = new BehaviorSubject<any>(null);
  public draggedData = this.dataSubject.asObservable();

  setDraggedData(data: any) {
    this.dataSubject.next(data);
  }

  private datajobSubject = new BehaviorSubject<any>(null);
  public draggedjobData = this.datajobSubject.asObservable();

  setjobDraggedData(data: any) {
    this.datajobSubject.next(data);
  }
}
