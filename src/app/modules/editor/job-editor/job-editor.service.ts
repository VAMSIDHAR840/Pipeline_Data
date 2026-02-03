import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../../core/http/request.service';
import { Base64Service } from '../../../shared/service/base64.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { inTasks, outTasks } from './task-meta-generator/task.data'
interface TaskInfo {
  system: any;
  custom: any;
}

@Injectable({
  providedIn: 'root'
})

export class JobEditorService {
  private static url: string = window['base_url'];
  private static outComponents = outTasks;
  private static inComponents = inTasks;
  private taskStore: TaskInfo;
  private jobTasks: Array<any> = [];
  private allTasks: Array<any> = [];
  restrictCloseFlag: boolean = false;
  splittedmodifiedScript: any[];
  public setJobTasksData() {
    let data = sessionStorage.getItem('com.job') || '';
    if (data && data !== 'null') {
      data = this.base64Service.decode(data);
      this.jobTasks = JSON.parse(data);
    }
  }

  constructor(private http: HttpRequestService,
    private base64Service: Base64Service,
    private snackBarService: SnackBarService,) {
    this.setJobTasksData();
  }

  getAllTasks() {
    return this.http.invoke({
      method: 'GET',
      url: JobEditorService.url,
      path: ``,
      serviceName:"getAllTasksBaseInfo",
      consumerName:"BIZVIZPIPELINE",
      body:{},
      byPassPlugin:true
    });
  }

  getMetaData(data){
    return this.http.invoke({
      method:"POST",
      url:JobEditorService.url,
      path:"",
      serviceType:"generate_ai_code",
      body:data,
      byPassPlugsystem:true
    })
  }

  validateSandboxName(request) {
    return this.http.invoke({
      method: request.method,
      byPassGateway: true,
      path: '/files/checkFileExists',
      body: request.data
    });
  }

  getNodePoles(request){
    return this.http.invoke({
      method: request.method,
      byPassGateway1: true,
      path: request.path,
      body: {}
    });
   }

  validateScript(body) {
    return this.http.invoke({
      method: 'POST',
      url: JobEditorService.url,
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
      url: JobEditorService.url,
      path: 'api/v1/connection/validateConnection',
      body: body,
      consumerName:"BIZVIZPIPELINE",
      serviceName:"validateConnection",
      byPassPlugin:true
    });
  }

  private saveComponentsToStorage() {
    let pipelineComponets = JSON.stringify(this.jobTasks);
    pipelineComponets = this.removeDataPrepBinding(pipelineComponets);
    sessionStorage.setItem('com.job', this.base64Service.encode(pipelineComponets));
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
      if (dynamicComponents.indexOf(pc.data.data.taskId) > -1) {
        let prepProperties = pc.data.uiJson.data.type.taskUIMetaData.properties;
        prepProperties.forEach(pp => {
          if (pp.hasOwnProperty('isDynamic') && pp.isDynamic) {
            pp.dynamicOption.response = {};
          }
        });
      }
    });
    return JSON.stringify(pComponents);
  }

  saveTaskMetaInfo(component: { uiJson: any, data: any }) {
    const idx = this.jobTasks.findIndex(p => p.id === component.uiJson.id);
    if (idx === -1) {
      this.jobTasks.push({
        id: component.uiJson.id,
        data: component
      });
    } else {
      this.jobTasks[idx].data = component;
    }
    this.saveComponentsToStorage();
  }

  getTaskDataById(id: string) {
    /** Get components with property values */
    const idx = this.jobTasks.findIndex(p => p.id === id);
    const result = (idx !== -1) ? { success: true, data: this.jobTasks[idx] } : { success: false };
    return result;
  }

  getLinkDataById(id: string) {
    let flowchartData = sessionStorage.getItem('ui.flowchart');
    flowchartData = JSON.parse(flowchartData);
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
    return joinCompFlag === 'false' ? [] : pipelineComponets;
  }

  setJoinMetaData(linkId) {
    this.jobTasks.forEach(pc => {
      if (pc.data.data.taskId === 'comp_15318105046662284') {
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
    this.jobTasks.forEach(pc => {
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
      const pComponent = this.jobTasks.find(pc => pc.id === key);
      if (pComponent && pComponent.data && compData[key].type.action) {
        pComponent.data.data.action = compData[key].type.action;
      }
    }
  }
  getAllTaskMetadata() {
    /** Get all the components with property values */
    let flowchartData = sessionStorage.getItem('ui.flowchart');
    flowchartData = JSON.parse(flowchartData);
    for (let i = 0; i < this.jobTasks.length; i++) {
      const value = this.jobTasks[i]
      if (value) {
        value['data']['data']['nextTasks'] = []
        value['data']['data']['prevTasks'] = []
        if (!value['data']['data']['taskInstanceId']) {
          value['data']['data']['taskInstanceId'] = `task_inst${i}_${Date.now()}`
        }
      }
    }
    const links = Object.entries(flowchartData['links']);
    for (let i = 0; i < this.jobTasks.length; i++) {
      const task = this.jobTasks[i];
      if (task) {
        for (const [idx, value] of links) {
          if (value['fromOperator'] === task.id) {
            const toTask = this.jobTasks.find(t => t?.id === value['toOperator'])
            if (toTask && task.data && toTask.data) {
              const isIdx = task['data']['data']['nextTasks'].findIndex(taskId => taskId === toTask['data']['data']['taskInstanceId']);
              if (isIdx === -1) {
                task['data']['data']['nextTasks'].push(toTask['data']['data']['taskInstanceId'])
              }
            }
          }
          if (value['toOperator'] === task.id) {
            const toTask = this.jobTasks.find(t => t?.id === value['fromOperator'])
            const isIdx = task['data']['data']['prevTasks'].findIndex(taskId => taskId === toTask['data']['data']['taskInstanceId']);
            if (isIdx === -1 && toTask) {
              task['data']['data']['prevTasks'].push(toTask['data']['data']['taskInstanceId'])
              if (task['data']['data']['prevTasks'] && task['data']['data']['taskId'] === 'task_16741035664679525') {
                const inputs = Object.entries(task['data']['uiJson']['data']['properties']['inputs'])
                if (value['toConnector'] === ((inputs[0])[0]) && task['data']['data']['prevTasks'][1] === toTask['data']['data']['taskInstanceId']) {
                  task['data']['data']['prevTasks'].reverse();
                }
              }
            }
          }
        }
      }
    }
    const tempPC = this.setJoinDatasources(this.jobTasks);
    if (tempPC.length === 0) {
      return false;
    } else {
      return tempPC.map(p => p['data']['data']);
    }
  }

  deleteTask(id: string) {
    const idx = this.jobTasks.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.jobTasks.splice(idx, 1);
      this.saveComponentsToStorage();
    }
  }

  getJobTasks() {
    return this.jobTasks;
  }

  clearJobTasks() {
    this.jobTasks = [];
  }

  getWorkflowJson() {
    return {
      'currentJob': sessionStorage.getItem('currentJob') ? sessionStorage.getItem('currentJob') : "" ,
      'com.job': sessionStorage.getItem('com.job') ? sessionStorage.getItem('com.job')  : "" ,
      // 'ui.event': sessionStorage.getItem('ui.event'),
      'ui.flowchart': sessionStorage.getItem('ui.flowchart') ? sessionStorage.getItem('ui.flowchart') : ""
    };
  }

  setWorkflowJson(data) {
    if (data['com.job'] && data['com.job'] !== 'null') {
      const jobData = this.base64Service.decode(data['com.job']);
      const job = JSON.parse(jobData) || [];
      const flowChart = JSON.parse(data['ui.flowchart'])
      if (job.length > 0) {
        const operatorKeys = Object.keys(flowChart.operators) || []
        const jobs = job.filter(j => j.id === operatorKeys.find(key => key === j.id))
        data['com.job'] = this.base64Service.encode(JSON.stringify(jobs))
      }
    }
    // sessionStorage.setItem('currentJob', data.currentJob);
    sessionStorage.setItem('com.job', data['com.job']);
    // sessionStorage.setItem('ui.event', data['ui.event']);
    sessionStorage.setItem('ui.flowchart', data['ui.flowchart']);
    this.setJobTasksData();
  }

  setTaskData(data) {
    this.taskStore = data;
  }

  setAllJobTasks(data) {
    this.allTasks = data;
  }

  getAllJobTasks() {
    return this.allTasks;
  }

  getTaskData() {
    return this.taskStore;
  }

  updateTaskName(id, name) {
    const index = this.jobTasks.findIndex(component => component.id === id);
    if (index !== -1) {
      this.jobTasks[index].data.data.displayName = name;
      this.jobTasks[index].data.uiJson.data.properties.title = name;
      this.jobTasks[index].data.uiJson.data.title = name;
      this.jobTasks[index].data.uiJson.title = name;
      this.jobTasks[index].data.uiJson.data.type.name = name;
    }
  }

  duplicateData(ids) {
    let copiedComponent;
    const index = this.jobTasks.findIndex(component => component.id === ids.parentId);
    if (index !== -1) {
      copiedComponent = JSON.parse(JSON.stringify(this.jobTasks[index]?.data));
      // this.jobTasks.push({'id' : ids.childId, data : this.jobTasks[index].data});
    } else {
      copiedComponent = (JSON.parse(localStorage.getItem('copiedComponentData')))?.data;
    }
    if (copiedComponent) {
      copiedComponent.uiJson.data.type.version = ids.updatedComponentFromDB.type.version;
      copiedComponent.data.containerImageVersion = ids.updatedComponentFromDB.type.version;
      copiedComponent.data.taskInstanceId = undefined;
      copiedComponent.data.action = 'stop'; //for bug fix 835
      copiedComponent.data.UiId = ids.childId;
      copiedComponent.uiJson.id = ids.childId;
      copiedComponent.uiJson.data.type.UiId = ids.childId;
      copiedComponent.data.inEvent = '';
      copiedComponent.data.outEvent = [];
      copiedComponent.uiJson.data.type.action = 'stop'; //for bug fix 835
      // delete copiedComponent.data.action; 
      this.jobTasks.push({ id: ids.childId, data: copiedComponent });
      this.saveComponentsToStorage();
    }
  }

  saveDataToLocalStorage(ids) {
    const index = this.jobTasks.findIndex(component => component.id === ids.id);
    if (index !== -1) {
      localStorage.setItem('copiedComponentData', JSON.stringify({ 'id': ids.id, 'data': this.jobTasks[index].data }));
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
