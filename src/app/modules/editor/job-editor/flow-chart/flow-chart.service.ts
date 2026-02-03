import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface INgMessage {
  action: string;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class FlowChartService {

  private messageSource = new BehaviorSubject({
    action: ''
  });
  currentMessage = this.messageSource.asObservable();

  constructor() { }

  send(message: INgMessage) {
    this.messageSource.next(message);
  }

}
