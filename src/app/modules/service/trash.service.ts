import { Injectable } from "@angular/core";
import { HttpRequestService } from "../../core/http/request.service";
import * as Rx from "rxjs";

@Injectable()
export class TrashService {
  private spacekey: string;
  private userId: string;
  private static url: string = window["base_url"];

  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage["bvz_spacekey"];
    this.userId = sessionStorage["bvz_userid"];
  }

  getTrashJobs() {
    return this.http.invoke({
      method: "GET",
      url: TrashService.url,
      path: ``,
      consumerName:'BIZVIZPIPELINE',
      serviceName:'getTrashedJobs',
      byPassPlugin:true,
      body:{}
    });
  }

  getTrashPipleines() {
    return this.http.invoke({
      method: "GET",
      url: TrashService.url,
      path: ``,
      consumerName:'BIZVIZPIPELINE',
      serviceName:'getTrashedPipelines',
      body:{},
      byPassPlugin: true
    });
  }

  deletePipeline(pipelineId: string) {
    return this.http.invoke({
      method: "DELETE",
      url: TrashService.url,
      path: `/api/v1/pipeline/deleteTrashedPipeline/${pipelineId}/${this.spacekey}`,
      serviceName:"deleteTrashedPipeline",
      consumerName:"BIZVIZPIPELINE",
      body:{"pipelineId":pipelineId,"space_key":this.spacekey},
      byPassPlugin:true
    });
  }

  deleteJob(jobId: string) {
    return this.http.invoke({
      method: "DELETE",
      url: TrashService.url,
      path: `/api/v1/job/deleteTrashedJob/${jobId}/${this.spacekey}`,
      serviceName:"deleteTrashedJob",
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      body:{"jobId":jobId}
    });
  }

  recoverPipeline(pipelineId) {
    return this.http.invoke({
      method: "PUT",
      url: TrashService.url,
      path: `/api/v1/pipeline/recoverPipeline/${pipelineId}/${this.spacekey}/${this.userId}`,
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"recoverPipeline",
      body:{"pipelineId":pipelineId}
    });
  }

  recoverJob(jobId) {
    return this.http.invoke({
      method: "PUT",
      url: TrashService.url,
      path: `/api/v1/job/recoverJob/${jobId}/${this.spacekey}/${this.userId}`,
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"recoverJob",
      body:{"jobId":jobId}
    });
  }
}
