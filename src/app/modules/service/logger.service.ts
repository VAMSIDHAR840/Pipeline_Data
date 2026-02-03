import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class LoggerService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getLogs() {
        return this.http.invoke({
            method: 'GET',
            url: LoggerService.url,
            path: '',
            serviceName: "getServerConfByConfType",
            consumerName: "BIZVIZPIPELINE",
            body: { "confType": "Logger_new" },
            byPassPlugin: true
        });
    }

    updateLogs(body) {
        return this.http.invoke({
            method: 'PUT',
            url: LoggerService.url,
            path: 'api/v1/configuration',
            body: body,
            serviceName:"updateConfiguration",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }
}
