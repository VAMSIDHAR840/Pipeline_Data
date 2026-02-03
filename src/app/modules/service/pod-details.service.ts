import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class PodService {
    private static url: string = window['base_url'];
    private spacekey: string;
    private userId: string;

    constructor(private http: HttpRequestService) {
        this.spacekey = sessionStorage['bvz_spacekey'];
        this.userId = sessionStorage['bvz_userid'];
    }

     getPodDetails() {
        return this.http.invoke({
            method: 'GET',
            url: PodService.url,
            path: `api/v1/pod/getSystemComponentDetails/${this.spacekey}`,
            serviceName:"getSystemComponentDetails",
            consumerName:"BIZVIZPIPELINE",
            body:{"spaceKey":this.spacekey},
            byPassPlugin:true
        });
    }

    getPodLogs(id, startTime, endTime) {
        const date = startTime && endTime ? `?startTime=${startTime}&endTime=${endTime}` : '?getAll=true';
        startTime = startTime ? startTime.toString() : null
        endTime = startTime ? endTime.toString() : null
        return this.http.invoke({
            method: 'GET',
            url: PodService.url,
            path: `api/v1/pipelines/getKubePodLogs/${id}.0/${this.spacekey}${date}`,
            serviceName:"getKubePodLogs",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body: { podName: id,spaceKey: this.spacekey,...(startTime && endTime ? { startTime , endTime } : { getAll : true } )}
        });
    }

    deletePod(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: PodService.url,
            path: `api/v1/pipeline/deletePod/${id}`
        });
    }
}
