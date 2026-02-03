import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

interface IWorkflowJson {
    pipelineId: string;
    workFlowJson: Object;
    spaceKey:string;
}

interface IPythonScriptJson {
    componentName: string;
    script: string;
    startFunName: string;
    inputData: string;
}

@Injectable()
export class WorkflowService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    createWorkflow(body: IWorkflowJson) {
        return this.http.invoke({
            method: 'POST',
            url: WorkflowService.url,
            path: `api/v1/workflow`,
            body: body,
            serviceName:"createPipelineWorkflow",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
        });
    }

    getWorkflowById(pipelineId: string) {
        return this.http.invoke({
            method: 'GET',
            url: WorkflowService.url,
            path: `api/v1/workflow/${pipelineId}`,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"getPipelineWorkflow",
            body:{"pipelineId":pipelineId},
            byPassPlugin:true
        });
    }

    updateWorkflow(body: IWorkflowJson) {
        return this.http.invoke({
            method: 'PUT',
            url: WorkflowService.url,
            path: `api/v1/workflow/update`,
            body: body,
            serviceName:"updatePipelineWorkflow",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            headers:{"docid": body.pipelineId}
        });
    }

    deleteWorkflow(pipelineId: string) {
        return this.http.invoke({
            method: 'DELETE',
            url: WorkflowService.url,
            path: `api/v1/workflow/delete/${pipelineId}`
        });
    }

    getEventStatus(eventName: string) {
        return this.http.invoke({
            method: 'GET',
            url: WorkflowService.url,
            path: `api/v1/events/eventStatus/${eventName}`,
            serviceName:"getEventStatus",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"eventName":eventName}
        });
    }

    checkPythonScript(body: IPythonScriptJson) {
        return this.http.invoke({
            method: 'POST',
            url: WorkflowService.url,
            path: `api/v1/pipeline/customScriptValidate/python`,
            body: body
        });
    }
}
