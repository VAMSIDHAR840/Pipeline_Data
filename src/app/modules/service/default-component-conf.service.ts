import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class DefaultComponentConfService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getDefaultConfiguration() {
        return this.http.invoke({
            method: 'GET',
            url: DefaultComponentConfService.url,
            path: '',
            serviceName:"getServerConfByConfType",
            consumerName:"BIZVIZPIPELINE",
            body:{"confType":"resource_new"},
            byPassPlugin:true
        });
    }

    updateDefaultconfiguration(body) {
        return this.http.invoke({
            method: 'PUT',
            url: DefaultComponentConfService.url,
            path: 'api/v1/configuration',
            body: body,
            serviceName:"updateConfiguration",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }
}
