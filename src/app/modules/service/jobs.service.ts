import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';
import { forkJoin } from 'rxjs';

@Injectable()
export class JobsService {
  private static url: string = window['base_url'];
  private static savedjobs: Array<any> = [];
  private spacekey: string;
  private userId: string;
  private token: string;
  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage['bvz_spacekey'];
    this.userId = sessionStorage['bvz_userid'];
    this.token = localStorage['bvz_token'];
  }

  setAllJob(jobs) {
    JobsService.savedjobs = jobs;
  }

  getJobNameFromId(jobId: string): string | null {
    return JobsService.savedjobs.filter(job => job.jobId === jobId)[0]?.jobDefinition?.name;
  }

  getJobHistory(jobId: string) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      serviceName:"getJobInstancesHistory",
      body:{"jobId":jobId},
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

  getJobChain(jobId: string) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      serviceName:"getJobChains",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobId":jobId},
      byPassPlugin:true
    })
  }
  killOrphanPods(id, name) {
    return this.http.invoke({
      method: 'DELETE',
      url: JobsService.url,
      path: `/api/v1/job/forceDeleteOrphanPodByJobId/${id}/${this.spacekey}/${name}`,
      serviceName:"forceDeleteOrphanPodByPipeOrJobId",
      consumerName:"BIZVIZPIPELINE",
      body:{"appName":name,"pipelineId":id,"spaceKey":this.spacekey},
      byPassPlugin:true
    });
  }
  deleteJobHistory(jobId: string) {
    const request1 = this.http.invoke({
      method: 'DELETE',
      url: JobsService.url,
      path: `/api/v1/jobInstances/clear/${jobId}`,
      serviceName:"deleteJobInstances",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobId":jobId},
      byPassPlugin:true
    });
    const request2 = this.http.invoke({
      method: 'DELETE',
      url: JobsService.url,
      path: `/api/v1/plat/deleteSystemJobsLogs/${this.spacekey}/${this.userId}/${jobId}`,
      serviceName:"deleteSystemJobsLogs",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobId":jobId},
      byPassPlugin:true
    });
    return forkJoin([request1, request2])
  }

  getAllJob() {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      path: `api/v1/listAllJobs`,
      byPassPlugin:true,
      serviceName:"getAllJobs",
      consumerName:"BIZVIZPIPELINE",
      body:{}
    });
  }

  getFiveJobsStatus() {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      path: `api/v1/job/listTopFiveJobsStatus`,
      serviceName:"listTopFiveJobsStatus",
      consumerName:"BIZVIZPIPELINE",
      body:{},
      byPassPlugin:true
    });
  }

  pinJob(jobid: string, isPinned: boolean) {
    return this.http.invoke({
      method: 'PUT',
      url: JobsService.url,
      path: `api/v1/job/toPinJob/${this.userId}/${jobid}/${isPinned}`,
      serviceName:"toPinJob",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      body:{"isPinned":isPinned,"jobId":jobid}
    });
  }

  previewModeJob(job: any) {
    return this.http.invoke({
      method: 'PUT',
      url: JobsService.url,
      path: `api/v1/job/changeStatusPreview/${this.userId}/${job.jobId}/${!job.isRunning}/${!job.isPreviewModeEnabled}`,
      body: {"jobId":job.jobId,"isRunning":!job.isRunning,"mode":  (!job.isPreviewModeEnabled).toString() ,"spaceKey":sessionStorage.getItem('bvz_spacekey')},
      serviceName:"changeStatusPreview",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      headers:{"docid": job.jobId}
    });
  }

  activeOrDeactivateJob(job: any) {
    return this.http.invoke({
      method: 'PUT',
      url: JobsService.url,
      path: `api/v1/job/changeStatus/${this.userId}/${job.jobId}/${!job.isRunning}`,
      body: {"isRunning":!job.isRunning,"jobId":job.jobId},
      byPassPlugin:true,
      serviceName:"changeStatusJob",
      consumerName:"BIZVIZPIPELINE",
      headers:{"docid": job.jobId}
    });
  }

  previewDataJob(job: any) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: `api/v1/job/getPreview/${job.jobId}/${job.taskInstanceId}`,
      body: {"taskInstanceId":job.taskInstanceId,"jobId":job.jobId},
      serviceName:"getJobPreview",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      headers:{"docid": job.jobId}
    });
  }

  previewSchemaJob(job: any) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: `api/v1/job/getPreviewSchema/${job.jobId}/${job.taskInstanceId}`,
      body: {"taskInstanceId":job.taskInstanceId,"jobId":job.jobId},
      serviceName:"getJobPreviewSchema",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

  createJob(body: any) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      path: 'api/v1/job',
      body: body,
      serviceName:"createJob",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

  getJobById(id) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getJobById",
      byPassPlugin:true,
      body:{"jobId":id}
    });
  }

  jobAsApi(body) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      path: ``,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"updateJobAsApi",
      byPassPlugin:true,
      body:body
    });
  }

  updateJob(body: any) {
    return this.http.invoke({
      method: 'PUT',
      url: JobsService.url,
      path: 'api/v1/job',
      body: body,
      serviceName:"updateJob",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      headers:{"docid": body.jobId}
    });
  }

  deleteJob(id: string) {
    return this.http.invoke({
      method: 'DELETE',
      url: JobsService.url,
      path: ``,
      body:{"jobId":id},
      byPassPlugin:true,
      serviceName:"deleteJobById",
      consumerName:"BIZVIZPIPELINE"
    });
  }

  getJobByActiveLogs(id) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: `api/v1/job/getAdvanceLogs/${id}/${this.spacekey}`,
      serviceName:"getAdvanceLogs",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      body:{"jobId":id,"spaceKey":this.spacekey},
      headers:{"docid": id}
    });
  }

  getJobByLogs(id, numberOfLogs) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      serviceName:"getJobUILogs",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobId":id,"records":numberOfLogs},
      byPassPlugin:true
    });
  }

  getTaskByLogs(id, numberOfLogs) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getTaskUILogs",
      body:{"taskInstanceId":id,"records":numberOfLogs},
      byPassPlugin:true
    });
  }

  getJobVersion(job: any) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      byPassPlugin:true,
      serviceName:"checkJobAvailableNewVersions",
      consumerName:"BIZVIZPIPELINE",
      body:{"jobsBaseInfoId":job.jobsBaseInfoId,"jobId":job.jobId}
    });
  }
// [{"type":"text","key":"data","value":"{jobId:job_17032225478113067,jobsBaseInfoId:jobBaseInfo_16782812567607773}"}]
  updateJobVersion(job: any) {
    return this.http.invoke({
      method: 'PUT',
      url: JobsService.url,
      path: ``,
      serviceName:"upgradeVersion",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      body:{"jobsBaseInfoId":job.jobsBaseInfoId,"jobId":job.jobId},
      headers:{"docid": job.jobId}
    });
  }

  getDefaultConfig() {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: ``,
      serviceName:"getServerConfByConfType",
      consumerName:"BIZVIZPIPELINE",
      body:{"confType":"job_resource"},
      byPassPlugin:true
    });
  }

  getGroupUsers(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      body: data,
      path: '/document/getusersfromgroups'
    });
  }

  getUserPrivileges() {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      body: { id: 15 },
      path: '/datasource/loadJobPrivilege'
    });
  }

  saveUserPrivileges(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      body: data,
      path: '/datasource/shareJobService'
    });
  }

  getJobPrivilegeDetails(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      body: { dataSourceId: data },
      path: '/datasource/getJobPrivilegeDetails'
    });
  }

  pushJobGit(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      byPassGateway: true,
      path: '',
      consumerName: 'DATAPIPELINEAUTHENTICATION',
      serviceName: 'pushJobToNewVCS',
      spacekey: this.spacekey,
      body: data
    });
  }

   pullJobVC(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      byPassGateway: true,
      path: '',
      consumerName: 'BVZGIT',
      serviceName: 'pullJobFromVCS',
      spacekey: this.spacekey,
      body: data
    });
  }

  getJobMonitoringLogs(id) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path:"",
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getJobMonitorLogs",
      body:{"jobId":id},
      byPassPlugin:true
    })
  }

  getJobMonitoringInstanceLogs(id) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: `api/v1/job/getJobInstanceLogs/${id}`,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"getJobInstanceLogs",
      body:{"hostName":id},
      byPassPlugin:true
    })
  }

  clearMetricsData(id) {
    return this.http.invoke({
      method: 'DELETE',
      url: JobsService.url,
      path: `/api/v1/job/clearMetrics/${id}`,
      body:{"jobId":id},
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"clearJobMetrics" 
    })
  }

  getPodLogs(id, jobId) {
    return this.http.invoke({
      method: 'GET',
      url: JobsService.url,
      path: `api/v1/pipelines/getPodNames/${jobId}/${id}/${this.spacekey}/${this.userId}`,
      byPassPlugin:true,
      serviceName:"getPodNames",
      consumerName:"BIZVIZPIPELINE",
      body:{"componentInstanceId":id,"jobId":jobId} 
    });
  }

  getKubeLogs(name, time, getALlLogsFlag = false) {
    const getAllLogs = getALlLogsFlag ? 'getAll=true' : '';
    if (time !== '') {
      return this.http.invoke({
        method: 'GET',
        url: JobsService.url,
        path: `api/v1/pipelines/getKubeLogs/${name}/${this.spacekey}/${this.userId}?startTime=${time}&${getAllLogs}`,
        // serviceName:"getKubeLogs",
        // consumerName:"BIZVIZPIPELINE",
        // byPassPlugin:true,
        // body:{}
      });
    } else {
      return this.http.invoke({
        method: 'GET',
        url: JobsService.url,
        path: `api/v1/pipelines/getKubeLogs/${name}/${this.spacekey}/${this.userId}${getALlLogsFlag ? '?' : ''}${getAllLogs}`,
        // serviceName:"getKubeLogs",
        // consumerName:"BIZVIZPIPELINE",
        // byPassPlugin:true,
        // body:{}
      });
    }
  }

  downloadJobPodLogs(history) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      body: {},
      path: `/files/getJobLogfile/${history.jobId}/${history.jobInstanceId}?spacekey=${this.spacekey}&token=${this.token}`
    });
  }

  viewPodLogs(data) {
    return this.http.invoke({
      method: 'POST',
      url: JobsService.url,
      byPassGateway: true,
      path: '',
      consumerName: 'BIZVIZSANDBOXPROCESS',
      serviceName: 'readJobLogs',
      body: data
    });
  }

}
