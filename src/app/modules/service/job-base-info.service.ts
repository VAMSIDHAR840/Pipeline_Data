import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class JobBaseInfoService {
  private static url: string = window['base_url'];
  constructor(private http: HttpRequestService) {
  }
  getAllJobBaseInfo() {
    return this.http.invoke({
      method: 'GET',
      url: JobBaseInfoService.url,
      path: ``,
      serviceName:"getAllJobsBaseInfo",
      consumerName:"BIZVIZPIPELINE",
      body:{},
      byPassPlugin:true
    });
  }

  createJobBaseInfo(body: any) {
    return this.http.invoke({
      method: 'POST',
      url: JobBaseInfoService.url,
      path: 'api/v1/jobsbaseInfo',
      body: body,
      serviceName:"createJobBaseInfo",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

  getJobBaseInfoById(id) {
    return this.http.invoke({
      method: 'GET',
      url: JobBaseInfoService.url,
      path: ``,
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getJobsBaseInfoById",
      body:{"jobBaseInfoId":id}
    });
  }

   updateComponent(body: any) {
    return this.http.invoke({
      method: 'PUT',
      url: JobBaseInfoService.url,
      path: 'api/v1/jobsbaseInfo',
      body: body,
      serviceName:"updateJobsbaseInfo",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

  deleteJobBaseInfo(id: string) {
    return this.http.invoke({
      method: 'DELETE',
      url: JobBaseInfoService.url,
      path: `api/v1/jobsbaseInfo/${id}`,
      serviceName:"deleteJobBaseInfo",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobBaseInfoId":id},
      byPassPlugin:true
    });
  }
}
