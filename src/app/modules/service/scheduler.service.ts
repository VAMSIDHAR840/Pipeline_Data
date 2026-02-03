import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class SchedulerService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getAllScheduler() {
        return this.http.invoke({
            method: 'POST',
            url: SchedulerService.url,
            path: 'api/v1/pipeline/getSchedulerByUser',
            body:{},
            consumerName:"BIZVIZPIPELINE",
            serviceName:"getSchedulerByUser",
            byPassPlugin:true
        });
    }

    getSchedulerHistory(schedulerId) {
        return this.http.invoke({
            method: 'GET',
            url: SchedulerService.url,
            path: ``,
            serviceName:"schedulerHistory",
            consumerName:"BIZVIZPIPELINE",
            body:{"schedulerId":schedulerId},
            byPassPlugin:true
        });
    }
}
