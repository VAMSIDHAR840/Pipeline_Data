import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';
import { IEvent } from '../editor/model/event.model';

@Injectable()
export class EventService {
    private static url: string = window['base_url'];
    private static eventList = [];
    constructor(private http: HttpRequestService) { }

     createEvent(body: IEvent) {
        return this.http.invoke({
            method: 'POST',
            url: EventService.url,
            path: 'api/v1/events/createEvent',
            body: body,
            serviceName:"createEvent",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    getAllEvent(pipelineId: string) {
        return this.http.invoke({
            method: 'GET',
            url: EventService.url,
            path: `api/v1/events/getAll/${pipelineId}`,
            serviceName:"getAllEvents",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"pipelineId":pipelineId}
        });
    }

    updateEvent(body: IEvent) {
        body['spaceKey'] = sessionStorage.getItem('bvz_spacekey')
        return this.http.invoke({
            method: 'PUT',
            url: EventService.url,
            path: 'api/v1/events/update',
            body: body,
            serviceName:"updateEvent",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            headers:{"docid": body.pipelineId}
        });
    }

    deleteEvent(eventName: any) {
        return this.http.invoke({
            method: 'DELETE',
            url: EventService.url,
            path: `api/v1/events/deleteTopic/${eventName}`,
            serviceName:"deleteTopic",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body: eventName?.isMapped === true ? eventName : {"eventName":eventName}
        });
    }

    flushEvent(event: IEvent) {
        return this.http.invoke({
            method: 'DELETE',
            url: EventService.url,
            path: `api/v1/events/flush/${event.eventName}/${event.pipelineId}`,
            serviceName:"flushEvent",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"pipelineId":event.pipelineId,"eventName":event.eventName}
        });
    }

    getEventStatus(eventName: string) {
        return this.http.invoke({
            method: 'GET',
            url: EventService.url,
            path: `api/v1/events/eventStatus/${eventName}`
        });
    }

    getMappingData(eventName: string) {
        return this.http.invoke({
            method: 'GET',
            url: EventService.url,
            path: `api/v1/events/getEventInfo/${eventName}`,
            serviceName:"getEventInfo",
            consumerName:"BIZVIZPIPELINE",
            body:{"eventName":eventName},
            byPassPlugin:true
        });
    }
}