import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';
import { ComponentData } from '../settings/model/component';

@Injectable()
export class ComponentService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }
    getAllComponents() {
        return this.http.invoke({
            method: 'GET',
            url: ComponentService.url,
            path: `api/v1/componentInfo`,
            body:{},
            serviceName:"getAllComponentsInfo",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    createComponent(body: ComponentData) {
        return this.http.invoke({
            method: 'POST',
            url: ComponentService.url,
            path: 'api/v1/componentInfo',
            body: body,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"createComponentInfo",
            byPassPlugin:true
        });
    }

    getComponentById(id) {
        return this.http.invoke({
            method: 'GET',
            url: ComponentService.url,
            path: ``,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"getComponentsBaseInfoById",
            body:{"componentId":id},
            byPassPlugin:true
        });
    }

    updateComponent(body: ComponentData) {
        return this.http.invoke({
            method: 'PUT',
            url: ComponentService.url,
            path: 'api/v1/componentInfo',
            body: body,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"updateComponentInfo",
            byPassPlugin:true
        });
    }
    deleteComponent(id: string) {
        return this.http.invoke({
            method: 'DELETE',
            url: ComponentService.url,
            path: `api/v1/componentInfo/${id}`,
            serviceName:"deleteComponentInfo",
            consumerName:"BIZVIZPIPELINE",
            body:{"componentId":id},
            byPassPlugin:true
        });
    }
}
