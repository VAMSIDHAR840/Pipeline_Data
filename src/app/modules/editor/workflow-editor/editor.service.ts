import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../../core/http/request.service';
import { Base64Service } from '../../../shared/service/base64.service';
import { outComponents, inComponents } from './meta-generator/component.data';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
interface ComponentInfo {
    system: any;
    custom: any;
}
@Injectable()
export class EditorService {
    private static url: string = window['base_url'];
    private static outComponents = outComponents;
    private static inComponents = inComponents;
    private pipelineComponets: Array<any> = [];
    private componentStore: ComponentInfo;
    splittedmodifiedScript: Array<any>;
    restrictCloseFlag: boolean = false;
    alltheName: any[] = []
    /** Reinitialize pipeline component data (when reload the page) */
    public setPipelineComponentsData() {
        let data = sessionStorage.getItem('com.pipeline') || '';
        if (data && data !== 'null') {
            data = this.base64Service.decode(data);
            this.pipelineComponets = this.isJsonString(data);
        }
    }

    public setPipelineComponentsFromData(data) {
        const pipelineData = this.base64Service.decode(data);
        this.pipelineComponets = this.isJsonString(pipelineData);
        return this.pipelineComponets;
    }

    private isJsonString(str) {
        try {
            return JSON.parse(str);
        } catch (e) {
            return [];
        }
    }

    constructor(
        private http: HttpRequestService,
        private base64Service: Base64Service,
        private snackBarService: SnackBarService,
        private TranslatePipeService:TranslatePipeService
    ) {
        this.setPipelineComponentsData();
        this.splittedmodifiedScript = [];
    }

    getAllComponents() {
        return this.http.invoke({
            method: 'GET',
            url: EditorService.url,
            path: ``,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"getAllComponentsInfo",
            body:{},
            byPassPlugin:true
        });
    }

    getAllComponentIcons() {
        return this.http.invoke({
            method: 'GET',
            url: EditorService.url,
            path: ``,
            serviceName:"getAllImages",
            consumerName:"BIZVIZPIPELINE",
            body:{},
            byPassPlugin:true
        });
    }

    getpreviewMetaData(eventName) {
        return this.http.invoke({
            method: 'GET',
            url: EditorService.url,
            path: `api/v1/pipeline/getpreviewMetaData/${eventName}`,
            serviceName:"getPreviewMetaData",
            consumerName:"BIZVIZPIPELINE",
            body:{"eventName":eventName},
            byPassPlugin:true
        });
    }

    getTimestampValues(pipelineId,outEvent){
        return this.http.invoke({
            method:'POST',
            url:EditorService.url,
            path:"",
            serviceName:'getEventOffsetLogsMetadata',
            consumerName:'BIZVIZPIPELINE',
            body:{"pipelineId":pipelineId,"outEvent":outEvent},
            byPassPlugin: true
        })
    }

    updateTimeStampValues(obj){
        return this.http.invoke({
            method:'POST',
            url:EditorService.url,
            path:"",
            serviceName:'updateEventOffsetLogsCompInstId',
            consumerName:'BIZVIZPIPELINE',
            body:{"outEvent":obj.outEvent,"lastUpdatedOn":obj.lastUpdatedOn,"oldComponentInstId":obj.oldComponentInstId,"type":obj.type,"pipelineId":obj.pipelineId,"componentInstId":obj.componentInstId},
            byPassPlugin: true
        })
    }

    getComponentMetaData(id) {
        return this.http.invoke({
            method: "POST",
            path: "",
            utl: EditorService.url,
            body: { "componentId": id },
            serviceName: "getComponentMetaData",
            consumerName: "BIZVIZPIPELINE",
            byPassPlugin: true
        })
    }

    validateScript(body) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            path: 'api/v1/script/validateScript',
            body: body,
            serviceName:"validateScript",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    validateConnection(body) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            path: 'api/v1/connection/validateConnection',
            body: body,
            consumerName:"BIZVIZPIPELINE",
            serviceName:"validateConnection",
            byPassPlugin:true
        });
    }

    registerSchema(body) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            path: 'api/v1/avro/registerSchema',
            body: body
        });
    }

    updateSyncEvent(data) {
        return this.http.invoke({
            method: 'PUT',
            url: EditorService.url,
            path: 'api/v1/events/update',
            body: data,
            serviceName:"updateEvent",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            headers:{"docid": data.pipelineId}
        });
    }

    getAllDataSet(request) {
        return this.http.invoke({
            method: request.method,
            url: request.url,
            path: request.path,
            body: request.body,
            headers: request.headers
        });
    }

    getAllProjects(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getAllProjects',
            body: request.body.data
        });
    }

    getNodepools() {
        return this.http.invoke({
            method: 'POST',
            consumerName: "BIZVIZSETTINGS",
            serviceName: "getSettings",
            spacekey: sessionStorage.getItem('bvz_spacekey'),
            path: "/settings/getNodepools",
            body: {id: "",  type: 166, status: 1,settings: ""}
        });
    }

    getDatasets(request) {
        return this.http.invoke({
            method: request.method,
            byPassGateway: true,
            path: request.path,
            body: request.body
        });
    }

    getSandbox(request) {
        return this.http.invoke({
            method: request.method,
            byPassGateway: true,
            path: request.path,
            body: request.body
        });
    }

    validateSandboxName(request) {
        return this.http.invoke({
            method: request.method,
            byPassGateway: true,
            path: '/files/checkFileExists',
            body: request.data
        });
    }

    getExcelSheetName(request) {
        console.log(request);

        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'BIZVIZSANDBOXPROCESS',
            serviceName: 'getSheetNames',
            body: request.body.data
        });
    }

    pullPipelineScript(data) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'pullPipelineScript',
            body: data
        });
    }

    fetchComponentVersions(data) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'fetchComponentVersions',
            body: data
        });
    }
    exportPipelineScriptForVersion(data) {
        return this.http.invoke({
            method: 'POST',
            url: EditorService.url,
            byPassGateway: true,
            path: '',
            consumerName: 'BVZGIT',
            serviceName: 'exportPipelineScriptForVersion',
            body: data
        });
    }
    getAllNoteBookModels(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getAllPublishedNoteBookModelsForPipeline',
            body: request.body.data
        });
    }

    getSslCertificateFolder(request) {
        return this.http.invoke({
            method: request.method,
            path: request.path,
            body: request.body,
            byPassGateway: true,
            consumerName: 'BIZVIZSETTINGS',
            serviceName: 'getSettings',
        });
    }

    getAllPublishedNotebooks(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getAllPublishedNotebooks',
            body: request.body.data
        });
    }

    getBucketNames(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'BIZVIZDATALAKE',
            serviceName: 'getAllDatalake',
            body: request.body.data
        });
    }

    getAllAutoMLModels(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getOnlyAutomlModelsForPipeline',
            body: request.body.data
        });
    }

    getModels(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getOnlyAutomlModelsForPipeline',
            body: {}
        });
    }

    getNotebookById(request) {
        return this.http.invoke({
            method: request.body.method,
            byPassGateway: true,
            path: '',
            consumerName: 'NOTEBOOK',
            serviceName: 'getNotebookById',
            body: request.body.data
        });
    }

    datasetMapping(body) {
        return this.http.invoke({
            method: 'POST',
            path: '',
            byPassGateway: true,
            consumerName: 'DATAPREPAUTHENTICATION',
            serviceName: 'listComponentMappings',
            body: body
        });
    }

    dataPrepList(body) {
        return this.http.invoke({
            method: 'POST',
            path: '',
            byPassGateway: true,
            consumerName: 'DATAPREPAUTHENTICATION',
            serviceName: 'listAllActions',
            body: body
        });
    }

    authenticateUser(request) {
        return this.http.invoke({
            method: request.method,
            url: request.url,
            path: request.path,
            body: request.body,
            headers: request.headers
        });
    }

    viewEditQueryService(request) {
        return this.http.invoke({
            method: request.method,
            url: request.url,
            path: request.path,
            body: request.body,
            headers: request.headers
        });
    }

    dynamicRequest(request) {
        if(request?.path === "api/v1/apiingestion/getCredentials"){
            return this.http.invoke({
                method: 'GET',
                consumerName:"BIZVIZPIPELINE",
                serviceName:"getCredentials",
                url: EditorService.url,
                body:{},
                byPassPlugin:true,
                path: ``,
            });
        }else if(request?.path === "api/v1/apiingestion/refreshIngestionSecret"){
            return this.http.invoke({
                method: 'GET',
                consumerName:"BIZVIZPIPELINE",
                serviceName:"refreshIngestionSecret",
                url: EditorService.url,
                body:{},
                byPassPlugin:true,
                path: ``,
            });
        }else{
        return this.http.invoke({
            method: request.method,
            url: request.url,
            path: request.path
        });
    }
 }

    getPreviewData(id, fetchOption, time?) {
        const timeRange = (time && (time?.start || time?.end)) ? `?startTime=${time.start}&endTime=${time.end}` : ''
        return this.http.invoke({
            method: 'GET',
            url: EditorService.url,
            path: `api/v1/pipeline/getpreviewData/${id}/${fetchOption}${timeRange}`,
            serviceName:"getPreviewData",
            consumerName:"BIZVIZPIPELINE",
            body:{"fetchOption":"latest","eventName":id},
            byPassPlugin:true,
            headers:{"docid": id }
        });
    }

    activeOrDeactivateComponent(pipeline, component, status) {
        return this.http.invoke({
            method: 'PUT',
            url: EditorService.url,
            path: `api/v1/pipeline/changeComponentStatus/${pipeline.pipelineId}/${component.componentInstanceId}/${status}`,
            body: {"componentInstanceId":component.componentInstanceId,"pipelineId":pipeline.pipelineId,"status":status},
            serviceName:"changeComponentStatus",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            headers:{"docid":pipeline.pipelineId}
        });
    }

    saveComponentsToStorage() {
        let pipelineComponets = JSON.stringify(this.pipelineComponets);
        pipelineComponets = this.removeDataPrepBinding(pipelineComponets);
        sessionStorage.setItem('com.pipeline', this.base64Service.encode(pipelineComponets));
    }

    removeDataPrepBinding(pipelineComps) {
        let pComponents = JSON.parse(pipelineComps);
        let dynamicComponents = ['comp_15397756183951040',
            'comp_15319949641608234',
            'comp_15319949680635820',
            'comp_15415736045820945',
            'comp_154157360458209459',
            'comp_154157360458209451',
            'comp_16188590124008978'
        ];
        pComponents.forEach(pc => {
            if (dynamicComponents.indexOf(pc.data.data.componentId) > -1) {
                let prepProperties = pc.data.uiJson.data.type.componentUIMetaData.properties;
                prepProperties.forEach(pp => {
                    if (pp.hasOwnProperty('isDynamic') && pp.isDynamic) {
                        pp.dynamicOption.response = {};
                    }
                });
            }
        });
        return JSON.stringify(pComponents);
    }

    saveComponentMetaInfo(component: { uiJson: any, data: any }) {
        /** Save or update pipeline component information */
        /**
         * Once save the component info, it should save in the service as well as
         * base64 string will save in the local storage so if user will reload the page
         * then we can take it and re-render it
         * ---------------------------------
         * Save component with id
         * ---------------------------------
         * Use this JSON for creating the pipeline component JSON
         *  1. So for that first take the data pass data to a model
         *    Example: SFTP Reader
         *  {
                "host" : "192.168.10.17",
                "path" : "bizviz@192.168.10.17:22",
                "userName" : "bizviz",
                "password" : "bizviz@123",
                "readerPath" : "/home/bizviz/SFTP_TEST2/",
                "channel" : "sftp",
                "selectedCols" : []
            }
        * and once save the workflow the appropriate "componentMetaData" from component properties that we saved
        */
        const idx = this.pipelineComponets.findIndex(p => p.id === component.uiJson.id);
        if (idx === -1) {
            this.pipelineComponets.push({
                id: component.uiJson.id,
                data: component
            });
        } else {
            this.pipelineComponets[idx].data = component;
        }
        /** If user will reload the page then we can take it and re-render from sessionStorage */
        this.saveComponentsToStorage();
    }

    getComponentDataById(id: string) {
        /** Get components with property values */
        const idx = this.pipelineComponets.findIndex(p => p.id === id);
        const result = (idx !== -1) ? { success: true, data: this.pipelineComponets[idx] } : { success: false };
        return result;
    }

    getLinkDataById(id: string) {
        let flowchartData = sessionStorage.getItem('ui.flowchart');
        if (flowchartData && flowchartData['links']) {
            const link = flowchartData['links'][id];
            return (link !== undefined) ? { success: true, data: link } : { success: false };
        } else {
            return { success: false }
        }
    }

    getOperator(id: string) {
        let flowchartData = sessionStorage.getItem('ui.flowchart');
        flowchartData = JSON.parse(flowchartData);
        return flowchartData['operators'][id];
    }

    private setJoinDatasources(pipelineComponets) {
        let joinCompFlag = 'true';
        pipelineComponets.forEach((pC, index) => {
            if (pC.data.data.componentId === 'comp_15318105046662284') {
                let sourceDataFirstID = pC.data.data.componentMetaData.sourceDataFirst || '';
                let sourceDataSecondID = pC.data.data.componentMetaData.sourceDataSecond || '';
                if (typeof (sourceDataFirstID) === 'object') {
                    const sdfOne = pipelineComponets.find(comp =>
                        JSON.stringify(comp.data.data.componentMetaData) === JSON.stringify(sourceDataFirstID.sourceData));
                    if (sdfOne) {
                        sourceDataFirstID = sdfOne.id;
                    }
                }
                if (typeof (sourceDataSecondID) === 'object') {
                    const sdfTwo = pipelineComponets.find(comp =>
                        JSON.stringify(comp.data.data.componentMetaData) === JSON.stringify(sourceDataSecondID.sourceData));
                    if (sdfTwo) {
                        sourceDataSecondID = sdfTwo.id;
                    }
                }
                const tempPipelineComponents = pipelineComponets;
                const __idxFirstDS = tempPipelineComponents.findIndex(_pC => _pC.id === sourceDataFirstID);
                if (__idxFirstDS !== -1) {
                    const firstDSMetadata = pipelineComponets[__idxFirstDS].data.data.componentMetaData;
                    let firstDSDataType = pipelineComponets[__idxFirstDS].data.data.componentId;
                    switch (firstDSDataType) {
                        case 'comp_15317537372623480': firstDSDataType = 'hdfs';
                            break;
                        case 'comp_15318102463459898': firstDSDataType = 'cassandra';
                            break;
                        case 'comp_15317537306302889': firstDSDataType = 's3';
                            break;
                        case 'comp_15318102542939136': firstDSDataType = 'jdbc';
                            break;
                        case 'comp_15318102569555531': firstDSDataType = 'es';
                            break;
                        case 'comp_15317536254503819': firstDSDataType = 'sftp';
                            break;
                    }
                    pipelineComponets[__idxFirstDS].data.data.isDeploy = false;
                    pipelineComponets[__idxFirstDS].data.data.outEvent = [];
                    pipelineComponets[index].data.data.componentMetaData.sourceDataFirst = {
                        'sourceData': firstDSMetadata,
                        'sourceDataType': firstDSDataType
                    };
                } else {
                    this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.join_Component_not_specified_or_saved`) , 'Try Again!', { type: 'error' });
                    joinCompFlag = 'false';
                    return false;
                }
                const __idxSecondDS = tempPipelineComponents.findIndex(_pC => _pC.id === sourceDataSecondID);
                if (__idxSecondDS !== -1) {
                    const secondDSMetadata = pipelineComponets[__idxSecondDS].data.data.componentMetaData;
                    let secondDSDataType = pipelineComponets[__idxSecondDS].data.data.componentId;
                    switch (secondDSDataType) {
                        case 'comp_15317537372623480': secondDSDataType = 'hdfs';
                            break;
                        case 'comp_15318102463459898': secondDSDataType = 'cassandra';
                            break;
                        case 'comp_15317537306302889': secondDSDataType = 's3';
                            break;
                        case 'comp_15318102542939136': secondDSDataType = 'jdbc';
                            break;
                        case 'comp_15318102569555531': secondDSDataType = 'es';
                            break;
                        case 'comp_15317536254503819': secondDSDataType = 'sftp';
                            break;
                    }
                    pipelineComponets[__idxSecondDS].data.data.isDeploy = false;
                    pipelineComponets[__idxSecondDS].data.data.outEvent = [];
                    pipelineComponets[index].data.data.componentMetaData.sourceDataSecond = {
                        'sourceData': secondDSMetadata,
                        'sourceDataType': secondDSDataType
                    };
                } else {
                    this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.join_Component_not_specified`) , 'Try Again!', { type: 'error' });
                    joinCompFlag = 'false';
                    return false;
                }
                pC.data.data.componentMetaData.joinColumns.forEach(conditionList => {
                    if (conditionList.condition === '') {
                        conditionList.condition = 'and';
                    }
                });
                // if (__idxFirstDS !== -1) {
                //     pipelineComponets.splice(__idxFirstDS, 1);
                //     __idxSecondDS = pipelineComponets.findIndex(_pC => _pC.id === sourceDataSecondID);
                //     if (__idxSecondDS !== -1) {
                //         pipelineComponets.splice(__idxSecondDS, 1);
                //     }
                // }
            }
        });

        return joinCompFlag === 'false' ? [] : pipelineComponets;
    }
    setJoinMetaData(linkId) {
        this.pipelineComponets.forEach(pc => {
            if (pc.data.data.componentId === 'comp_15318105046662284') {
                if (pc.data.data.componentMetaData.sourceDataFirst === linkId) {
                    pc.data.data.componentMetaData.sourceDataFirst = '';
                } else
                    if (pc.data.data.componentMetaData.sourceDataSecond === linkId) {
                        pc.data.data.componentMetaData.sourceDataSecond = '';
                    }
            }
        });
    }

    removeInOutBinding(linkData) {
        this.pipelineComponets.forEach(pc => {
            if (pc.data.data.UiId === linkData.fromOperator) {
                pc.data.data.outEvent = '';
            }
            if (pc.data.data.UiId === linkData.toOperator) {
                pc.data.data.inEvent = '';
            }
        });
    }
    setAllComponentMetadataActions(compData) {
        const keys = Object.keys(compData);
        for (const key of keys) {
            const pComponent = this.pipelineComponets.find(pc => pc.id === key);
            if (pComponent && pComponent.data && compData[key].type.action) {
                pComponent.data.data.action = compData[key].type.action;
            }
        }
    }
    getAllComponentMetadata() {
        /** Get all the components with property values */
        let flowchartData = sessionStorage.getItem('ui.flowchart');
        flowchartData = JSON.parse(flowchartData);
        this.pipelineComponets.forEach(pc => {
            pc.data.data.outEvent = [];
            pc.data.data.inEvent = '';
        })
        if (flowchartData) {
            for (const [k1, v1] of Object.entries(flowchartData['operators'])) {
                if (v1['type'].hasOwnProperty('componentId')) {
                    if (EditorService.outComponents.indexOf(v1['type'].componentId) !== -1 || v1['type'].componentGroup === 'Custom') {
                        /** Reader */
                        for (const [k2, v2] of Object.entries(flowchartData['links'])) {
                            if (v2['fromOperator'] === k1) {
                                const eventNode = v2['toOperator'];
                                const eventObject = flowchartData['operators'][eventNode];
                                if (eventObject) {
                                    const eventName = eventObject.type['eventName'];
                                    const idx = this.pipelineComponets.findIndex(p => p.id === k1);
                                    if (idx !== -1) {
                                        if (eventName && eventObject.type['isFailover'] && this.pipelineComponets[idx]['data']['data']['onFailure'].indexOf(eventName) === -1) {
                                            this.pipelineComponets[idx]['data']['data']['onFailure'] = eventName;
                                        } else if (eventName && this.pipelineComponets[idx]['data']['data']['outEvent'].indexOf(eventName) === -1) {
                                            if (this.pipelineComponets[idx]['data']['data']['outEvent'].length > 0) { //
                                                this.pipelineComponets[idx]['data']['data']['outEvent'].push(eventName);
                                            } else {
                                                this.pipelineComponets[idx]['data']['data']['outEvent'] = [eventName];
                                            }
                                        }
                                        if ((this.pipelineComponets[idx]['data']['data']['outEvent'] && this.pipelineComponets[idx]['data']['data']['componentId'] === 'comp_16738668355077191') || (this.pipelineComponets[idx]['data']['data']['outEvent'] && this.pipelineComponets[idx]['data']['data']['componentId'] === 'comp_17385927532235290')) {
                                            const output = Object.entries(this.pipelineComponets[idx]['data']['uiJson']['data']['properties']['outputs']);
                                            const formOp = [v2['toOperator']]
                                            const toEvent = flowchartData['operators'][formOp]
                                            if (v2['fromConnector'] === ((output[0])[0]) && this.pipelineComponets[idx]['data']['data']['outEvent'][1] === toEvent.type['eventName']) {
                                                this.pipelineComponets[idx]['data']['data']['outEvent'].reverse();
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    if (EditorService.inComponents.indexOf(v1['type'].componentId) !== -1 || v1['type'].componentGroup === 'Custom') {
                        /** Writer */
                        for (const [k2, v2] of Object.entries(flowchartData['links'])) {
                            if (v2['toOperator'] === k1) {
                                const eventNode = v2['fromOperator'];
                                const eventObject = flowchartData['operators'][eventNode];
                                if (eventObject) {
                                    const eventName = eventObject.type['eventName'];
                                    const idx = this.pipelineComponets.findIndex(p => p.id === k1);
                                    if (idx !== -1) {
                                        this.pipelineComponets[idx]['data']['data']['inEvent'] = eventName;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            const tempPC = this.setJoinDatasources(this.pipelineComponets);
            if (tempPC.length === 0) {
                return false;
            } else {
                return tempPC.map(p => p['data']['data']);
            }
        }
    }

    deleteComponent(id: string) {
        const idx = this.pipelineComponets.findIndex(p => p.id === id);
        if (idx !== -1) {
            this.pipelineComponets.splice(idx, 1);
            this.saveComponentsToStorage();
        }
    }

    getPipelineComponents() {
        return this.pipelineComponets;
    }

    clearPipelineComponents() {
        this.pipelineComponets = [];
    }

    getWorkflowJson() {
        const data = { "operators": {}, "links": {}, "operatorTypes": {} }
        return {
            'currentPipeline': sessionStorage.getItem('currentPipeline'),
            'com.pipeline': sessionStorage.getItem('com.pipeline') ? sessionStorage.getItem('com.pipeline') : '',
            'ui.event': sessionStorage.getItem('ui.event') ? sessionStorage.getItem('ui.event') : '',
            'ui.flowchart': sessionStorage.getItem('ui.flowchart') ? sessionStorage.getItem('ui.flowchart') : JSON.stringify(data)
        };
    }

    setWorkflowJson(data) {
        if (data['com.pipeline'] && data['com.pipeline'] !== 'null') {
            const jobData = this.base64Service.decode(data['com.pipeline']);
            const job = JSON.parse(jobData) || [];
            const flowChart = JSON.parse(data['ui.flowchart'])
            if (job.length > 0) {
                const operatorKeys = Object.keys(flowChart.operators) || []
                const jobs = job.filter(j => j.id === operatorKeys.find(key => key === j.id))
                data['com.pipeline'] = this.base64Service.encode(JSON.stringify(jobs))
            }
        }
        // sessionStorage.setItem('currentPipeline', data.currentPipeline);
        sessionStorage.setItem('com.pipeline', data['com.pipeline']  ? data['com.pipeline'] : '' );
        sessionStorage.setItem('ui.event', data['ui.event']);
        sessionStorage.setItem('ui.flowchart', data['ui.flowchart']);
        this.setPipelineComponentsData();
    }

    setComponentData(data) {
        this.componentStore = data;
    }

    getComponentData() {
        return this.componentStore;
    }

    updateComponentName(id, name) {
        const index = this.pipelineComponets.findIndex(component => component.id === id);
        if (index !== -1) {
            this.pipelineComponets[index].data.data.displayName = name;
            this.pipelineComponets[index].data.uiJson.data.properties.title = name;
            this.pipelineComponets[index].data.uiJson.data.title = name;
            this.pipelineComponets[index].data.uiJson.title = name;
            this.pipelineComponets[index].data.uiJson.data.type.name = name;
        }
    }

    findtheCopyName(componentId) {
        this.alltheName = []
        const flowchartJSON = sessionStorage.getItem('ui.flowchart')
        const flowchart = JSON.parse(flowchartJSON);
        for (const operatorKey in flowchart.operators) {
            if (flowchart.operators.hasOwnProperty(operatorKey)) {
                const operator = flowchart.operators[operatorKey];
                if (componentId === operator.type.componentId) {
                    this.alltheName.push(operator.type.name)
                }
            }
        }
    }

    generateComponentUniqueName(existingNames: string[], baseName: string): string {
        const matchingNames = existingNames.filter(name => name.startsWith(baseName + '_cp_'));
        const sequenceNumbers = matchingNames.map(name => {
            const match = name.match(/_cp_(\d+)$/);
            return match ? parseInt(match[1], 10) : null;
        }).filter(num => num !== null);
        sequenceNumbers.sort((a, b) => a - b);
        let newSequenceNumber = 1;
        for (let i = 0; i < sequenceNumbers.length; i++) {
            if (sequenceNumbers[i] === newSequenceNumber) {
                newSequenceNumber++;
            } else {
                break;
            }
        }
        return `${baseName}_cp_${newSequenceNumber}`;
    }

    duplicateData(ids) {
        let copiedComponent;
        const index = this.pipelineComponets.findIndex(component => component.id === ids.parentId);
        if (index !== -1) {
            copiedComponent = JSON.parse(JSON.stringify(this.pipelineComponets[index].data));
        } else if (localStorage.getItem('copiedComponentData')) {
            copiedComponent = (JSON.parse(localStorage.getItem('copiedComponentData'))).data;
        }
        this.findtheCopyName(copiedComponent.data.componentId)
        const parts = copiedComponent.data.displayName.split('_cp_');
        let copyName = this.generateComponentUniqueName(this.alltheName, parts[0])
        if (copiedComponent) {
            copiedComponent.uiJson.data.type.version = ids.updatedComponentFromDB.type.version;
            copiedComponent.data.containerImageVersion = ids.updatedComponentFromDB.type.version;
            copiedComponent.data.componentInstanceId = undefined;
            copiedComponent.data.action = 'stop'; //for bug fix 835
            copiedComponent.data.UiId = ids.childId;
            copiedComponent.uiJson.id = ids.childId;
            copiedComponent.data.displayName = copyName
            copiedComponent.uiJson.title = copyName
            copiedComponent.uiJson.data.type.name = copyName
            copiedComponent.uiJson.data.properties.title = copyName
            copiedComponent.uiJson.data.type.UiId = ids.childId;
            copiedComponent.data.inEvent = '';
            copiedComponent.data.outEvent = [];
            copiedComponent.uiJson.data.type.action = 'stop'; //for bug fix 835
            delete copiedComponent.uiJson.data.type.alertAction
            delete copiedComponent.data.alertAction
            copiedComponent.uiJson.data.type.onFailure = ''
            copiedComponent.data.onFailure = ''
            this.pipelineComponets.push({ id: ids.childId, data: copiedComponent });
            this.saveComponentsToStorage();
        }
    }

    objectBrowserData(data) {
        if (data) {
            const idx = this.pipelineComponets.findIndex(com => com.id === data.id);
            idx > -1 ? this.pipelineComponets[idx] = data : this.pipelineComponets.push(data)
            this.saveComponentsToStorage();
        }
    }

    saveDataToLocalStorage(ids) {
        const index = this.pipelineComponets.findIndex(component => component.id === ids.id);
        if (index !== -1) {
            localStorage.setItem('copiedComponentData', JSON.stringify({ 'id': ids.id, 'data': this.pipelineComponets[index].data }));
        } else {
            localStorage.removeItem('copiedComponentData');
        }
    }
    getFunctionNamesFromScript(script) {
        let firstElementIsNotADefValue = false;
        const indexes = this.indexesOf(script, /def /g);
        this.splittedmodifiedScript = [];
        let selectedString = [];
        let fnNames = [];
        if (Object.keys(indexes).length !== 0) {
            let modifiedScript = "";
            if (indexes["def "][0] != 0) {
                firstElementIsNotADefValue = true;
            }
            let tempSelectedStringArray = [];
            tempSelectedStringArray = script.split(/def /g);
            for (var j = 0; j < tempSelectedStringArray.length; j++) {
                if (j == 0) {
                    if (firstElementIsNotADefValue === false && tempSelectedStringArray[0] !== "") {
                        selectedString.push("def " + tempSelectedStringArray[0]);
                    }
                }
                else if (tempSelectedStringArray[j] != "") {
                    selectedString.push("def " + tempSelectedStringArray[j]);
                }
            }
            selectedString.forEach(function (obj, i) {
                modifiedScript += obj + "\n";
            });
            let functionName;

            let splittedmodifiedScript_1 = modifiedScript.split(/def /g);
            for (var k = 0; k < splittedmodifiedScript_1.length; k++) {
                if (splittedmodifiedScript_1[k] != "") {
                    this.splittedmodifiedScript.push(splittedmodifiedScript_1[k]);
                }
            }
            for (var i = 0; i < this.splittedmodifiedScript.length; i++) {
                let tempIndexes = this.indexesOf(this.splittedmodifiedScript[i], /\(|\)/g);
                if (Object.keys(tempIndexes).length !== 0) {
                    const bindex = tempIndexes["("][0];
                    const eindex = tempIndexes[")"][0];
                    functionName = this.splittedmodifiedScript[i].substr(0, bindex) + this.splittedmodifiedScript[i].substr(eindex + 1).split(":")[0];
                    if (functionName !== "") {
                        fnNames.push({
                            key: functionName,
                            value: functionName
                        });
                    }
                } else {
                    functionName = this.splittedmodifiedScript[i];
                }
            }
        }
        return fnNames;
    }

    getFunctionInputTypeFromScript(funName) {
        let functionName;
        for (var i = 0; i < this.splittedmodifiedScript.length; i++) {
            let tempIndexes = this.indexesOf(this.splittedmodifiedScript[i], /\(|\)/g);
            if (Object.keys(tempIndexes).length !== 0) {
                const bindex = tempIndexes["("][0];
                const eindex = tempIndexes[")"][0];
                functionName = this.splittedmodifiedScript[i].substr(0, bindex) + this.splittedmodifiedScript[i].substr(eindex + 1).split(":")[0];
            }
            if (this.splittedmodifiedScript[i] != undefined) {
                let nextSplittedmodifiedScript = this.splittedmodifiedScript[i];
                let tempDataFrameIndexes = this.indexesOf(nextSplittedmodifiedScript, /\(|\)/g);

                if (Object.keys(tempDataFrameIndexes).length !== 0) {
                    let tempObj = nextSplittedmodifiedScript;
                    const re = /[^()]+(?=\))/g;
                    if (tempObj.replace(/\s/g, '').includes(funName + '()')) {
                        return '';
                    }
                    var tempdataFrames = tempObj.match(re);
                    if (tempdataFrames !== null) {
                        tempdataFrames = tempdataFrames[0].split(',');
                    } else {
                        tempdataFrames = [];
                    }
                } else {
                    tempdataFrames = [];
                }
                if (functionName === funName) {
                    return tempdataFrames[0];
                }
            }
        }
    }

    indexesOf(string, regex) {
        let match, indexes = {};
        regex = new RegExp(regex);
        while (match = regex.exec(string)) {
            if (!indexes[match[0]]) indexes[match[0]] = [];
            indexes[match[0]].push(match.index);
        }
        return indexes;
    }

    restrictPanelClose() {
        this.restrictCloseFlag = !this.restrictCloseFlag;
    }

    getRestrictCloseFlag() {
        return this.restrictCloseFlag;
    }
}
