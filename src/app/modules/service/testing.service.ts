import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class TestingService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getTestCases(compInstId) {
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/getTestcases/${compInstId}`,
            serviceName:"getTestcases",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"componentInstId":compInstId}
        });
    }

    updateTestCase(body) {
        return this.http.invoke({
            method: 'PUT',
            url: TestingService.url,
            path: `api/v1/unittest/updateTestcase/${body.pipelineId}/${body.componentInstId}/${body.testCaseId}`,
            body: body,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"updateTestcase",
            byPassPlugin:true
        });
    }
    uploadData(body) {
        body.comparisonLogic = JSON.stringify( body.comparisonLogic)
        body['spaceKey'] = sessionStorage.getItem('bvz_spacekey')
        return this.http.invoke({
            method: 'POST',
            url: TestingService.url,
            path: 'api/v1/unittest/uploadData',
            body: body,
            serviceName:"uploadTestCaseData",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    getReport(body) {
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/getReport/${body.compInstId}/${body.testId}`,
            serviceName:"getTestReport",
            consumerName:"BIZVIZPIPELINE",
            body:body,
            byPassPlugin:true
        });
    }

    getAllReports(compInstId) {
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/getAllReports/${compInstId}`,
            serviceName:"getAllTestReports",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{'componentInstanceId':compInstId}
        });
    }

    launchComponent(body) {
        return this.http.invoke({
            method: 'PUT',
            url: TestingService.url,
            path: `api/v1/unittest/changeStatus/${body.pipelineId}/${body.compInstId}`,
            body: body,
            byPassPlugin:true,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"changeStatusTestCase"
        });
    }

    stopComponent(body) {
        body['isRunning'] = false
        return this.http.invoke({
            method: 'PUT',
            url: TestingService.url,
            path: `api/v1/unittest/changeStatus/${body.pipelineId}/${body.compInstId}?activate=false`,
            body: body.data,
            byPassPlugin:true,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"changeStatusTestCase"
        });
    }

    viewInputData(body) {
        body["records"] = "10"
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/viewInputData/${body.compInstId}/${body.testId}?records=10`,
            serviceName:"viewInputData",
            consumerName:"BIZVIZPIPELINE",
            body:body,
            byPassPlugin:true
        });
    }

    deleteTestCase(body) {
        return this.http.invoke({
            method: 'DELETE',
            url: TestingService.url,
            path: `api/v1/unittest/deleteTestInput/${body.compInstId}/${body.testId}`,
            serviceName:"deleteTestInput",
            consumerName:"BIZVIZPIPELINE",
            body:{"componentInstId":body.compInstId,"testCaseId":body.testId},
            byPassPlugin:true
        });
    }

    getExpectedOutput(body) {
        body['records'] = "10"
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/viewExpectedOutput/${body.compInstId}/${body.testId}??records=10`,
            serviceName:"viewExpectedOutput",
            consumerName:"BIZVIZPIPELINE",
            body:body,
            byPassPlugin:true
        });
    }

    getComparisonLogic(compId) {
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/getComparisonLogics?componentId=${compId}`,
            serviceName:"getComparisonLogics",
            consumerName:"BIZVIZPIPELINE",
            body:{'componentId':compId},
            byPassPlugin:true
        });
    }

    getTestCasesStatus(compId) {
        return this.http.invoke({
            method: 'GET',
            url: TestingService.url,
            path: `api/v1/unittest/getTestCasesStatus/${compId}`,
            serviceName:"getTestCasesStatus",
            body:{"componentInstId":compId},
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }
    runAll(pipelineId) {
        return this.http.invoke({
            method: 'PUT',
            url: TestingService.url,
            path: `api/v1/unittest/runAll/${pipelineId}`,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"runAllTestCases",
            body:{"isRunning":true,"pipelineId":pipelineId},
            byPassPlugin:true
        });
    }
}
