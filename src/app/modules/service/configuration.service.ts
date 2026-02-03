import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';
import { ConfigurationData } from '../settings/model/configuration';

@Injectable()
export class ConfigurationService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    saveConfiguration(body: ConfigurationData) {
        return this.http.invoke({
            method: 'POST',
            url: ConfigurationService.url,
            path: 'api/v1/configuration/new',
            body: body
        });
    }

    getConfiguration() {
        return this.http.invoke({
            method: 'GET',
            url: ConfigurationService.url,
            path: 'api/v1/configuration/kafka'
        });
    }

    getAllModalList() {
        return this.http.invoke({
            method: 'GET',
            url: ConfigurationService.url,
            path: 'api/v1/pipeline/customModel/getAllModels'
        });
    }

    getAssociatedPipelines(modalId: string) {
        return this.http.invoke({
            method: 'GET',
            url: ConfigurationService.url,
            path: 'api/v1/pipeline/customModel/getModelPipeline/' + modalId
        });
    }
}
