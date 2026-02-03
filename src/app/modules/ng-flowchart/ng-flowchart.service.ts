import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface INgMessage {
    action: string;
    data?: any;
}
@Injectable()
export class NgFlowchartService {
    dbSync: any[] = [];
    private messageSource = new BehaviorSubject({
        action: ''
    });
    currentMessage = this.messageSource.asObservable();

    constructor() { }

    send(message: INgMessage) {
        this.messageSource.next(message);
    }

    setDbsyncSettings(data) {
        this.dbSync = data;
    }

    getDbsyncSettings() {
        return this.dbSync;
    }
}
