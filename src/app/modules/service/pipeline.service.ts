import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';
import { IPipeline } from '../model/pipeline';
import * as Rx from 'rxjs';

@Injectable()
export class PipelineService {
    private static url: string = window['base_url'];
    private subject: Rx.Subject<MessageEvent>;
    private spacekey: string;
    private userId: string;

    constructor(private http: HttpRequestService) {
        this.spacekey = sessionStorage['bvz_spacekey'];
        this.userId = sessionStorage['bvz_userid'];
    }

    activeOrDeactivatePipeline(pipeline: any) {
        return this.http.invoke({
            method: 'PUT',
            url: PipelineService.url,
            path: `api/v1/pipeline/changeStatus/${this.userId}/${pipeline.pipelineId}/${!pipeline.isRunning}`,
            body: { "pipelineId": pipeline.pipelineId, "isRunning": !pipeline.isRunning },
            serviceName: "changeStatusPipeline",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true,
            headers: { "docid": pipeline.pipelineId }
        });
    }

    getComponentData(id) {
        return this.http.invoke({
            method: "POST",
            path: "",
            utl: PipelineService.url,
            body: { "componentId": id },
            serviceName: "getComponentMetaData",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true
        })
    }

    createPipeline(body: IPipeline) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            path: 'api/v1/pipeline',
            body: body,
            serviceName: "createPipeline",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true
        });
    }

    // sendAdvanceLogs(body) {
    //     return this.http.invoke({
    //         method: 'POST',
    //         url: PipelineService.url,
    //         path: 'api/v1/plat/sendAdvanceLogs',
    //         body: body
    //     });
    // }

    // sendPipelineStatus(body) {
    //     return this.http.invoke({
    //         method: 'POST',
    //         url: PipelineService.url,
    //         path: 'api/v1/plat/sendPipelineStatus',
    //         body: body
    //     });
    // }

    getAllPipeline() {
        if (this.spacekey && this.userId) {
            return this.http.invoke({
                method: 'GET',
                url: PipelineService.url,
                path: '',
                byPassPlugin: true,
                consumerName: 'BIZVIZPIPELINE',
                serviceName: 'getAllPipelines',
                body: {}
            });
        } else {
            setTimeout(() => {
                this.spacekey = sessionStorage['bvz_spacekey'];
                this.userId = sessionStorage['bvz_userid'];
                this.getAllPipeline();
            }, 1000);
        }
    }

    pinPipeline(pipelineId: string, isPinned: boolean) {
        return this.http.invoke({
            method: 'PUT',
            url: PipelineService.url,
            path: `api/v1/pipeline/toPinPipeline/${this.userId}/${pipelineId}/${isPinned}`,
            serviceName: "toPinPipeline",
            consumerName: "BIZVIZPIPELINE",
            body: { "pipelineId": pipelineId, "isPinned": isPinned },
            byPassPlugin: true
        });
    }

    getPipelineById(id, mode?) {
        const body = mode ? { "pipelineId": `${id}`, "mode": "test" } : { "pipelineId": `${id}` };
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            serviceName: 'getPipelineById',
            consumerName: 'BIZVIZPIPELINE',
            byPassPlugin: true,
            body: body
        });
    }

    //     curl --location 'https://dev.labs.bdb.ai/cxf/bizviz/pluginService' \
    // --header 'Spacekey: 8854' \
    // --header 'Userid: 504333518' \
    // --header 'Authtoken: 4552a34541f7a83d36835a0898561c9a8854' \
    // --header 'Content-Type: application/x-www-form-urlencoded' \
    // --data-urlencode 'consumerName=BIZVIZPIPELINE' \
    // --data-urlencode 'serviceName=getPipelineById' \
    // --data-urlencode 'spacekey=8854' \
    // --data-urlencode 'data={"pipelineId":"dp_17037672700584350","mode":"test"}'

    updatePipeline(body: IPipeline) {
        return this.http.invoke({
            method: 'PUT',
            url: PipelineService.url,
            path: 'api/v1/pipeline',
            body: body,
            serviceName: "updatePipeline",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true,
            headers: { "docid": body.pipelineId }
        });
    }

    deletePipeline(id: string) {
        return this.http.invoke({
            method: 'DELETE',
            url: PipelineService.url,
            path: `api/v1/pipeline/deletePipelineById/${id}/${this.userId}`,
            serviceName: "deletePipelineById",
            consumerName: "BIZVIZPIPELINE",
            body: { "pipelineId": id, "userId": this.userId },
            byPassPlugin: true
        });
    }
    getPipelineByLogs(id, numberOfLogs) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getPipelineUILogs",
            body: { "pipelineId": id, "records": numberOfLogs },
            byPassPlugin: true
        });
    }

    getLogsByComponentId(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getComponentLogs",
            body: { "componentInstanceId": id },
            byPassPlugin: true
        });
    }

    getLogsByHostName(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getComponentLogsByHost",
            body: { "hostName": id },
            byPassPlugin: true
        });
    }

    getPipelineVersion(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            serviceName: "checkPipelineAvailableNewVersions",
            consumerName: "BIZVIZPIPELINE",
            body: { "pipelineId": id },
            byPassPlugin: true
        });
    }

    updateAllTags(id) {
        return this.http.invoke({
            method: 'PUT',
            url: PipelineService.url,
            path: ``,
            serviceName: "updateAllTags",
            consumerName: "BIZVIZPIPELINE",
            body: { "pipelineId": id },
            byPassPlugin: true,
            headers: { "docid": id }
        });
    }

    getAdvancedLogs(body) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/pipeline/getpodDetails/${body.pipelineId}/${this.spacekey}/${this.userId}?componentInstId=${body.compInstId}`,
            serviceName: "getPodDetails",
            consumerName: "BIZVIZPIPELINE",
            body: body,
            byPassPlugin: true,
            headers: { "docid": body.pipelineId }
        });
    }

    getPodLogs(id, pipelineId) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/pipelines/getPodNames/${pipelineId}/${id}/${this.spacekey}/${this.userId}`,
            byPassPlugin: true,
            serviceName: "getPodNames",
            consumerName: "BIZVIZPIPELINE",
            body: { "componentInstanceId": id, "pipelineId": pipelineId }
        });
    }

    getKubeLogs(name, time, getALlLogsFlag = false) {
        const getAllLogs = getALlLogsFlag ? 'getAll=true' : '';
        if (time !== '') {
            return this.http.invoke({
                method: 'GET',
                url: PipelineService.url,
                path: `api/v1/pipelines/getKubeLogs/${name}/${this.spacekey}/${this.userId}?startTime=${time}&${getAllLogs}`,
                serviceName: "getKubeLogs",
                consumerName: "BIZVIZPIPELINE",
                byPassPlugin: true,
                body: { "spaceKey": this.spacekey, "podName": name, "starttime": time }
            });
        } else {
            return this.http.invoke({
                method: 'GET',
                url: PipelineService.url,
                path: `api/v1/pipelines/getKubeLogs/${name}/${this.spacekey}/${this.userId}${getALlLogsFlag ? '?' : ''}${getAllLogs}`,
                serviceName: "getKubeLogs",
                consumerName: "BIZVIZPIPELINE",
                byPassPlugin: true,
                body: { "spaceKey": this.spacekey, "podName": name }
            });
        }
    }

    getMonitoringLogs(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `/api/v1/pipeline/getComponentMonitorLogs/${id}`,
            serviceName: "getComponentMonitorLogs",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true,
            body: { "hostName": id }
        })
    }

    getPipelineMonitoringLogs(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `/api/v1/pipeline/getPipelineMonitorLogs/${id}`,
            serviceName: "getPipelineMonitorLogs",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true,
            body: { "pipelineId": id }
        })
    }

    getPipelineMatrics(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `/api/v1/businessMetrics/getPipelineMetrics/${id}`
        })
    }

    getComponentMetrics(body) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            byPassPlugin: true,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getComponentMetrics",
            body: { "componentInstanceId": body.compInstId, "startTime": body.start, "endTime": body.end }
        })
    }

    clearMetricsData(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: PipelineService.url,
            path: `/api/v1/pipeline/clearMetrics/${id}`,
            body: { "pipelineId": id },
            byPassPlugin: true,
            serviceName: "clearPipelineMetrics",
            consumerName: "BIZVIZPIPELINE"
        })
    }

    pullpipelineVCS(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'pullPipeline',
            body: data
        });
    }

    pushpipelineVCS(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'exportPipelineForVersion',
            body: data
        });
    }

    pushjobVCS(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'pushJobForVCS',
            body: data
        });
    }

    pushpipelineGit(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'DATAPIPELINEAUTHENTICATION',
            serviceName: 'pushToNewVCS',
            body: data
        });
    }

    getUserPrivileges() {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            body: { id: 6 },
            path: '/datasource/loadPipelinePrivilege'
        });
    }

    getAllUsers() {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            body: {
                from: 0,
                rows: 99999,
                userFilter: '',
                spacekey: this.spacekey
            },
            path: '/user/getUsersList'
        });
    }

    saveUserPrivileges(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            body: data,
            path: '/datasource/sharepipelineservice'
        });
    }

    getPrivilegeDetails(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            body: { dataSourceId: data },
            path: '/datasource/getprivilegedetails'
        });
    }

    getGroupUsers(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            body: data,
            path: '/document/getusersfromgroups'
        });
    }

    fetchConfiguredBranch(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            consumerName: 'BVZGIT',
            serviceName: 'fetchComponentVersions',
            path: '',
            body: data
        });
    }

    fetchAvailableEntityVersions(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            byPassGateway: true,
            consumerName: 'DATAPIPELINEAUTHENTICATION',
            serviceName: 'datapipelineVCS',
            path: '',
            body: data
        });
    }

    getPipelineByActiveLogs(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/pipeline/getpodDetails/${id}/${this.spacekey}/${this.userId}`,
            serviceName: "getPodDetails",
            consumerName: "BIZVIZPIPELINE",
            body: { "spaceKey": this.spacekey, "pipelineId": id },
            byPassPlugin: true,
            headers: { "docid": id }
        });
    }

    killOrphanPods(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: PipelineService.url,
            path: `api/v1/pipeline/forceDeleteOrphanPodByPipeId/${id}/${this.spacekey}`,
            serviceName: "forceDeleteOrphanPodByPipeOrJobId",
            consumerName: "BIZVIZPIPELINE",
            body: { "appName": "pipeline", "pipelineId": id, "spaceKey": this.spacekey },
            byPassPlugin: true
        });
    }

    getPipelineTimeline(body) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            byPassPlugin: true,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getPipelineTimeline",
            body: body
        });
    }

    getPipelineLag(pipelineId) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            byPassPlugin: true,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getComponentsLag",
            body: { 'pipelineId': pipelineId }
        });
    }

    getRelations(pipelineId) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/businessMetrics/getPipelineRelations/${pipelineId}`
        });
    }
    getPipelineTimelineForComp(body) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: ``,
            byPassPlugin: true,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getTimeline",
            body: { "componentInstanceId": body.compId, "window": body.interval, "endTime": body.endTime, "startTime": body.startTime }
        });
    }

    getFailureData(id) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/failure/getFailureData/${id}`,
            serviceName: "getFailureData",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true,
            body: { "componentInstanceId": id }
        });
    }

    getFailurepreview(data) {
        return this.http.invoke({
            method: 'POST',
            url: PipelineService.url,
            path: 'api/v1/failure/getFailurePreview',
            body: data,
            serviceName: "getFailurePreview",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true
        });
    }

    getPipelineRelations(dpId: string) {
        return this.http.invoke({
            method: 'GET',
            url: PipelineService.url,
            path: `api/v1/businessMetrics/getPipelineRelations/${dpId}`,
            byPassPlugin: true,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getPipelineRelations",
            body: { 'pipelineId': dpId }
        })
    }

    getPipelineComponentConfig(dpId: string) {
        return this.http.invoke({
            method: "GET",
            url: PipelineService.url,
            path: `api/v1/pipeline/getComponentConfigForPipeline/${dpId}`,
            consumerName: "BIZVIZPIPELINE",
            serviceName: "getComponentConfigForPipeline",
            body: { "pipelineId": dpId },
            byPassPlugin: true
        })
    }

}
