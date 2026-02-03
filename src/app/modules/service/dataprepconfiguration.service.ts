import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class DataPrepConfigurationService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getAllScripts() {
        return this.http.invoke({
            method: 'GET',
            url: DataPrepConfigurationService.url,
            path: 'api/v1/dataprep/all',
        });
    }

    deleteScript(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: DataPrepConfigurationService.url,
            path: `api/v1/dataprep/${id}`
        });
    }

    getAssociatedPipelines(id) {
        return this.http.invoke({
            method: 'GET',
            url: DataPrepConfigurationService.url,
            path: `api/v1/dataprep/pipelines/${id}`
        });
    }
}
