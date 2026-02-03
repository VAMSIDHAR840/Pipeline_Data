import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

interface IWorkflowJson {
  jobId: string;
  workFlowJson: Object;
}

@Injectable()
export class JobWorkflowService {
  private static url: string = window['base_url'];
  constructor(private http: HttpRequestService) {
  }

  createJobWorkflow(body: IWorkflowJson) {
      return this.http.invoke({
          method: 'POST',
          url: JobWorkflowService.url,
          path: `api/v1/jobworkflow`,
          body: body,
          serviceName:"createJobWorkflow",
          consumerName:"BIZVIZPIPELINE",
          byPassPlugin:true
      });
  }

  getJobWorkflowById(jobId: string) {
      return this.http.invoke({
          method: 'GET',
          url: JobWorkflowService.url,
          path: `api/v1/jobworkflow/${jobId}`,
          consumerName:"BIZVIZPIPELINE",
          serviceName:"getJobWorkflow",
          body:{"jobId":jobId},
          byPassPlugin:true
      });
  }

  updateJobWorkflow(body: IWorkflowJson) {
      return this.http.invoke({
          method: 'PUT',
          url: JobWorkflowService.url,
          path: `api/v1/jobworkflow/update`,
          body: body,
          serviceName:"updateJobWorkflow",
          consumerName:"BIZVIZPIPELINE",
          byPassPlugin:true,
          headers:{"docid": body.jobId}
      });
  }

  deleteJobWorkflow(jobId: string) {
      return this.http.invoke({
          method: 'DELETE',
          url: JobWorkflowService.url,
          path: `api/v1/jobworkflow/delete/${jobId}`
      });
  }

}
