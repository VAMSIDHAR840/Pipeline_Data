import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable({
  providedIn: 'root'
})
export class PipelineAlertsService {
  private static url: string = window['base_url'];
  private spacekey: string;
  private userId: string;

  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage['bvz_spacekey'];
    this.userId = sessionStorage['bvz_userid'];
  }

  ignorePipelineComponent(pipelineId: string, compInstanceId: string, body) {
    body['pipelineId'] = pipelineId 
    body['componentInstanceId'] = compInstanceId
    body['alertState'] = "ignore"
    return this.http.invoke({
      method: "PUT",
      url: PipelineAlertsService.url,
      path: `api/v1/alerts/ignore/${pipelineId}/ignore/${this.userId}/${this.spacekey}/${compInstanceId}`,
      body: body,
      serviceName:"ignoreAlerts",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    })
  }

  ignoreAllPipelineComponent(pipelineId: string, body) {
    body['pipelineId'] = pipelineId
    body['alertState'] = "ignore"
    return this.http.invoke({
      method: "PUT",
      url: PipelineAlertsService.url,
      path: `api/v1/alerts/ignoreAll/${pipelineId}/ignore/${this.userId}/${this.spacekey}`,
      body: body,
      serviceName:"ignoreAllAlerts",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    })
  }

  pipelineHistory(pipelineId: string) {
    return this.http.invoke({
      method: "GET",
      url: PipelineAlertsService.url,
      path: `api/v1/alerts/history/${pipelineId}`,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getAlertsHistoryByPipelineId",
      byPassPlugin:true,
      body:{"pipelineId":pipelineId}
    })
  }

  pipelineComponentHistory(componentInstanceId: string) {
    return this.http.invoke({
      method: "GET",
      url: PipelineAlertsService.url,
      path: `api/v1/alerts/componentHistory/${componentInstanceId}`
    })
  }
}
