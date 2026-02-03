import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpRequestService } from '../../../../core/http/request.service';

@Injectable()
export class EventPanelService {

    private messageSource = new BehaviorSubject('default message');
    currentMessage = this.messageSource.asObservable();
    private saveEventSource = new BehaviorSubject('save');
    private static url: string = window['base_url'];

    saveEventMessage = this.saveEventSource.asObservable();
    constructor(private http: HttpRequestService) { }

    deleteEvent(event) {
        this.messageSource.next(event);
    }

    getSettings() {
        const spacekey = sessionStorage['bvz_spacekey'];
        return this.http.invoke({
            method: 'GET',
            url: EventPanelService.url,
            path: ``,
            serviceName:"getAllDBSyncSettings",
            consumerName:"BIZVIZPIPELINE",
            body:{},
            byPassPlugin:true
        });
    }

    flushAllEvents(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: EventPanelService.url,
            path: `api/v1/events/flushAll/${id}`,
            serviceName:"flushAllEvents",
            consumerName:"BIZVIZPIPELINE",
            body:{"pipelineId":id},
            byPassPlugin:true
        });
    }
}