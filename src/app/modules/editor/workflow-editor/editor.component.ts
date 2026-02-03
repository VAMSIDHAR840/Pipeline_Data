import { Component, OnInit, OnDestroy, ViewChild, HostListener, Inject, ViewEncapsulation, ElementRef } from '@angular/core';
import { IComponent, IPipelineComponent } from './model/component.model';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { NgFlowchartComponent } from '../../ng-flowchart/ng-flowchart.component';
import { PropertyComponentComponent } from './property-component/property-component.component';
import { IChartModel } from '../../ng-flowchart/model/flow-data';
import { IEventProperty } from './model/event.model';
import { NotifyService } from './service/notify.service';
import { EditorService } from './editor.service';
import { CreatePipelineComponent } from './modal-dialog/create-pipeline/create-pipeline.component';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { IPipeline } from '../../model/pipeline';
import { IFormData } from './model/property.model';
import { MetaGeneratorService } from './meta-generator/meta-generator.service';
import { PipelineService } from '../../service/pipeline.service';
import { NgFlowchartService } from '../../ng-flowchart/ng-flowchart.service';
import { ConfirmDialogComponent } from './modal-dialog/confirm-dialog/confirm-dialog.component';
import { Base64Service } from '../../../shared/service/base64.service';
import { forkJoin, Subject, debounceTime } from 'rxjs';
import { Store } from '@ngrx/store';
import { EventState } from '../model/event-state';
import { WorkflowService } from '../../service/workflow.service';
import { HelperService } from '../../../core/helper/helper.service';
import { UntypedFormControl } from '@angular/forms';
import * as _ from "lodash";
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ComponentConfigurationService } from '../../service/component-configuration.service';
import { PipelineOverviewComponent } from './pipeline-overview/pipeline-overview.component';
import { AlertHistoryComponent } from './modal-dialog/alert-history/alert-history.component';
import { DrawerWrapper } from '../../../shared/dialogs/drawer-wrapper/drawer-wrapper.component';
import { LtoRDrawerAnimation, RtoLDrawerAnimation, drawerAnimation } from '../../../shared/animations/panel-slide';
import { EventPanelComponent } from './event-panel/event-panel.component';
import { LogPanelComponent } from './log-panel/log-panel.component';
import { AdvanceLogPanelComponent } from './advance-log-panel/advance-log-panel.component';
import { VcsPushPullComponent } from '../../../shared/components/vcs-push-pull/vcs-push-pull.component';
let WebSocketinit: any = null;
declare let $;
import html2canvas from 'html2canvas';
import { MatMenuTrigger } from '@angular/material/menu';
import { RecentVisitedService } from '../../service/recent-visited.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
import { ExternalService } from '../../../core/services/external.service';
import { MonitorServiceService } from '../../../shared/components/common-list-table/monitor-service.service';

@Component({
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.css', './log-panel/log-panel.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [
    LtoRDrawerAnimation, RtoLDrawerAnimation, drawerAnimation
  ],
})

export class EditorComponent implements OnInit, OnDestroy {
  @ViewChild(NgFlowchartComponent, { static: false }) ngFlowchartComponent: NgFlowchartComponent;
  @ViewChild(PropertyComponentComponent, { static: false }) propertyComponentComponent: PropertyComponentComponent;
  @ViewChild(EventPanelComponent, { static: false }) eventPanelComponent: EventPanelComponent;
  @ViewChild(LogPanelComponent, { static: false }) logPanelComponent: LogPanelComponent;
  @ViewChild(AdvanceLogPanelComponent, { static: false }) advanceLogPanelComponent: AdvanceLogPanelComponent;
  // compPanel: 'open' | 'closed' = 'open';
  // compPanelStyle = {
  //   height: 'calc(100% - 4rem)', width: '18rem', "margin-left": '5px'
  // };
  rightPanel: 'open' | 'closed' = 'closed';
  rightPanelStyle = {
    height: 'calc(100% - 4rem)', width: '22.8rem', right: '0px', display: 'none'
  };

  buttonsToggle: 'open' | 'closed' = 'closed';
  overviewLoader: boolean = false;
  showOpenCompPanel: boolean = false;
  sharedEventRecord: any = {};
  flowChartLoad: boolean = true;
  previousDeletedComponentId: string;
  editorHeight: string;
  flowchartData: IChartModel;
  activateLoader: boolean = false;
  finderPanel: boolean = false;
  componentPanel: boolean = false;
  logPanelvalue: boolean = true;
  openLogsPanel: boolean = false;
  updateSharedEventRecord: boolean = false;
  savePipelineFlag: boolean = false;
  updateLoader: boolean = false;
  selectedEvent: IEventProperty;
  hideProperty: boolean = true;
  componentSelected: string;
  opSelected: boolean;
  systemComponents = [];
  customComponents = [];
  users = [];
  originalSystemComponents: string;
  originalCustomComponents: string;
  logsLoading: boolean = false;
  autoConnectComponent: boolean = true;
  pipelineInfo: IPipeline;
  compSaveDiff: any[] = [];
  sidePanelWidth: string;
  activatePipelineIcon: boolean = false;
  updateActivateLoader: boolean = false;
  fullScreenFlag: boolean = false;
  isPipelineRunning: boolean = false;
  isEditName: boolean = false;
  pipelineName: string = '';
  selectedComponent: any;
  componentOperator: boolean = false;
  showArea2: boolean = false;
  loaderSpinner: boolean = false;
  overlayLoaderHideContent: boolean = true;
  newVersions = [];
  pipelineIntervalTimer: any;
  logTabIndex = 0;
  ruleInfo = {
    isEnabled: true,
    rules: {
      rule: {
        'Component:Component': false,
        'Component:Event': true,
        'Event:Component': true,
        'Event:Event': false,
      }
    }
  };
  split = {
    flowchartPanelSize: 100,
    propertyPanelSize: 0,
    useTransition: true
  };
  possibleZooms = [0.5, 0.75, 1, 2, 3];
  currentZoom = 2;
  screenSize = 'Bottom';
  propPanelStyle: { [key: string]: string } = {};
  // boxWidth18 = 18;
  boxWidth23 = 22.8;
  isUnsavedData = true;
  checkConnectionService = true;
  searchComponent = new UntypedFormControl();
  searchOptions: string[] = [];
  allOptions: string[] = [];
  public keyUp = new Subject<string>();
  searchInput: string = '';
  socketCall: boolean = false;
  optionTogglerActive: boolean = false;
  searchAdvanceLogs: string = '';
  urlNavigate: string = '';
  expandAllAdvanceLogs: boolean = false;
  timedOutCloser: any;
  isPromptShown: boolean = false;
  navigatorLan: string = ''
  sidebarValue : string = 'false'

  @ViewChild(MatMenuTrigger) menuTrigger: MatMenuTrigger;

  @HostListener('window:beforeunload', ['$event'])
  doBeforeUnload($event) {
    if (this.isUnsavedData) {
      $event.returnValue = 'Please save your pipeline before!';
      this.isUnsavedData = false;
    }
  }

  @HostListener('window:focus', ['$event'])
  onFocus(event: any): void {
    this.checkPipelineCurrentInfo();
  }

  @HostListener("window:scroll", ['$event'])
  scrollHandler(event) {
    //we'll do some stuff here when the window is scrolled
    //return if browser is mozilla firefox as it is triggering scroll event on right click also...
    if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
      // Do Firefox-related activities
    } else {
      const menu = document.querySelector('.menu');
      if (menu) {
        menu['style'].display = 'none';
      }
      const editorMenu = document.querySelector('.editorMenu');
      if (editorMenu) {
        editorMenu['style'].display = 'none';
      }
    }
  }

  constructor(
    private store: Store<EventState>,
    private snackBarService: SnackBarService,
    private snackBar: MatSnackBar,
    public dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private notifyService: NotifyService,
    private editorService: EditorService,
    public componentConfigurationService: ComponentConfigurationService,
    private metaGeneratorService: MetaGeneratorService,
    private pipelineService: PipelineService,
    private ngFlowchartService: NgFlowchartService,
    private workflowService: WorkflowService,
    private location: Location,
    private helperService: HelperService,
    private base64Service: Base64Service,
    private recentVisitedService: RecentVisitedService,
    private TranslatePipeService: TranslatePipeService,
    private ExternalService:ExternalService,
    private monitorDataService: MonitorServiceService
  ) {
    let height = window.screen.height;
    height -= 231;
    this.editorHeight = height + 'px';
    this.sidePanelWidth = 280 + 'px';
    const subscription = this.keyUp
      .pipe(debounceTime(10))
      .subscribe(ev => {
        if (ev['target']['value'] === '') {
          this.systemComponents = JSON.parse(this.originalSystemComponents);
          this.customComponents = JSON.parse(this.originalCustomComponents);
        }
        this.searchOptions = this.allOptions;
        this.searchInput = ev['target']['value'];
        this.searchOptions = this.searchOptions.reduce((p, d) => {
          if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
            p.push(d);
          }
          return p;
        }, []);
      });
  }

  getNodes() {
    this.editorService.getNodepools().subscribe((result) => {
      const nodePools = result.nodepools.map(obj => ({
        key: Object.keys(obj)[0],
        value: Object.values(obj)[0]
      }));
      this.ExternalService.setNodePool(nodePools);
    })
  }


  private groupComponents(data: Array<IComponent> = []) {
    if (data.length > 0) {
      data.forEach((e) => {
       if (e.componentType === 'custom') {
          e.componentGroup = 'Custom';
          e.componentType = 'system';
          e['listingName'] = 'custom'
        }
      });
      const groupedByType = this.helperService.getGroupedData(data, 'componentType');
      const systemComponents = this.helperService.getGroupedData(groupedByType['system'], 'componentGroup');
      const customComponents = this.helperService.getGroupedData(groupedByType['custom'] || [], 'componentGroup');
      this.editorService.setComponentData({
        'system': systemComponents,
        'custom': customComponents
      });
      this.systemComponents = [];
      const order = ['Readers', 'Writers', 'Consumers', 'Producers', 'Transformations', 'Machine Learning', 'Scripting', 'Alerts', 'Scheduler'];
      for (const [key, value] of Object.entries(systemComponents)) {
        this.systemComponents.push({
          'title': key,
          'data': value,
          'state': 'inactive'
        });
        let allcomponents: any = value;
        allcomponents.forEach(v => this.searchOptions.push(v.name));
      }
      this.systemComponents = this.systemComponents.sort((item1, item2) => {
        const index1 = order.indexOf(item1.title);
        const index2 = order.indexOf(item2.title);
        return index1 - index2;
      });
      this.customComponents = [];
      for (const [key, value] of Object.entries(customComponents)) {
        this.customComponents.push({
          'title': key,
          'data': value,
          'state': 'inactive'
        });
        let allcomponents: any = value;
        allcomponents.forEach(v => this.searchOptions.push(v.name));
      }
      this.allOptions = this.searchOptions;
      this.originalCustomComponents = JSON.stringify(this.customComponents);
      this.originalSystemComponents = JSON.stringify(this.systemComponents);
    }
    if(!this.pipelineInfo?.components?.length){
      this.toggleComponentPanel()
    }
  }

  applyFilter(event) {
    if (event === '') {
      this.systemComponents = JSON.parse(this.originalSystemComponents);
      this.customComponents = JSON.parse(this.originalCustomComponents);
    }
    this.searchOptions = this.allOptions;
    this.searchInput = event;
    this.searchOptions = this.searchOptions.reduce((p, d) => {
      if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
        p.push(d);
      }
      return p;
    }, []);
    if(event !== '')
       this.findComponent(this.searchOptions)
  }
  
  findComponent(event) {
    const compName = event?.option?.value;
    this.systemComponents = JSON.parse(this.originalSystemComponents);
    this.customComponents = JSON.parse(this.originalCustomComponents);
    this.systemComponents = this.systemComponents.reduce((list, sc) => {
      sc.data = sc.data.reduce((inList, cp) => {
        if (cp.name === compName) {
          inList.push(cp);
        }
        return inList;
      }, []);
      if (sc.data.length > 0) {
        sc.state = 'active';
        list.push(sc);
      }
      return list;
    }, []);
    this.customComponents = this.customComponents.reduce((list, sc) => {
      sc.data = sc.data.reduce((inList, cp) => {
        if (cp.name === compName) {
          inList.push(cp);
        }
        return inList;
      }, []);
      if (sc.data.length > 0) {
        sc.state = 'active';
        list.push(sc);
      }
      return list;
    }, []);
  }


  // findComponent(event: string | string[]) {
  //   const compNames = Array.isArray(event) ? event : [event];
  //   this.systemComponents = JSON.parse(this.originalSystemComponents);
  //   this.systemComponents = this.systemComponents.reduce((list, sc) => {
  //     sc.data = sc.data.filter(cp => compNames.includes(cp.name));
  //     if (sc.data.length > 0) {
  //       sc.state = 'active';
  //       list.push(sc);
  //     }
  //     return list;
  //   }, []);
  // }


  // findComponent(event) {
  //   const compName = event
  //   this.systemComponents = JSON.parse(this.originalSystemComponents);
  //   this.systemComponents = this.systemComponents.reduce((list, sc) => {
  //     sc.data = sc.data.reduce((inList, cp) => {
  //       if (cp.name === compName) {
  //         inList.push(cp);
  //       }
  //       return inList;
  //     }, []);
  //     if (sc.data.length > 0) {
  //       sc.state = 'active';
  //       list.push(sc);
  //     }
  //     return list;
  //   }, []);
  // }

  private getAllComponents() {
    this.editorService.getAllComponents().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.groupComponents(result.data);
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    );
  }

  private checkPipelineCurrentInfo() {
    let currentPipeline = sessionStorage.getItem('currentPipeline');
    if (currentPipeline && currentPipeline != null) {
      currentPipeline = JSON.parse(currentPipeline);
      if (this.ngFlowchartComponent) {
        this.ngFlowchartComponent.setPipelineId(currentPipeline['pipelineId']);
      }
      this.getPipelineById(currentPipeline['pipelineId']);
    }
  }

  toggleExpandAllAdvanceLogs(value) {
    this.expandAllAdvanceLogs = value;
  }

  refreshLogs(showMsg = false) {
    this.searchAdvanceLogs = '';
    if (this.pipelineInfo && this.pipelineInfo.pipelineId) {
      this.logPanelComponent?.getLogsByPipelineId(this.pipelineInfo.pipelineId);
      this.advanceLogPanelComponent?.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId)
    }
  }

  filteredAdvanceLogs(log, value) {
    return JSON.stringify(log).toLowerCase().includes(value)
  }



  private getPipelineById(id: string, isOpened: boolean = false) {
    if (id) {
      this.pipelineService.getPipelineById(id).subscribe(
        res => {
          if (res && res.hasOwnProperty('success') && res['success']) {
            this.pipelineInfo = res.data;
            if (isOpened) {
              const recentData = { id: this.pipelineInfo.pipelineId, name: this.pipelineInfo.pipelineDefinition.name }
              this.recentVisitedService.setRecentVisited(recentData).subscribe(result => { })
            }
            if (this.pipelineInfo.components.length > 0) {
              this.activatePipelineIcon = true;
            } else {
              this.activatePipelineIcon = false;
            }
            this.setPipelineTitle(this.pipelineInfo);
            sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
          } else {
            this.snackBarService.open(res.message, '', { type: 'error' });
            this.resetWorkflowEditor('delete-pipeline');
          }
        },
        error => {
          console.log(error);
        }
      );
    }
  }

  applySearchAdvanceLogs(value) {
    this.searchAdvanceLogs = value.toLowerCase();
  }

  private initializeChartData() {
    this.flowchartData = {
      operators: {},
      operatorTypes: {},
      links: {}
    };
  }

  private setPipelineTitle(data: any) {
    this.pipelineName = data?.pipelineDefinition?.name;
    this.isPipelineRunning = data?.isRunning;
  }

  private setPipelineInfo() {
    this.pipelineInfo = JSON.parse(sessionStorage.getItem('currentPipeline'));
    this.setPipelineTitle(this.pipelineInfo);
  }

  private loadWorkflowByPipelineId(id) {
    this.loaderSpinner = true;
    this.socketCall = true;
    this.workflowService.getWorkflowById(id)
      .subscribe(response => {
        if (response && response.success) {
          if (response.data.workFlowJson.hasOwnProperty('ui.flowchart')) {
            this.flowchartData = response.data.workFlowJson['ui.flowchart'] ? JSON.parse(response.data.workFlowJson['ui.flowchart']) : this.flowchartData;
            this.editorService.setWorkflowJson(response.data.workFlowJson);
            this.pipelineService.getPipelineById(id).subscribe(res => {
              if (res && res.hasOwnProperty('success') && res['success']) {
                this.pipelineInfo = res.data;
                this.setPipelineInfo();
                if (this.pipelineInfo?.components && this.pipelineInfo?.components?.length > 0) {
                  for (const comp of this.pipelineInfo?.components) {
                    if (this.flowchartData.operators[comp.UiId]) {
                      this.flowchartData.operators[comp.UiId]['type']['action'] = comp.action
                      this.flowchartData.operators[comp.UiId]['type']['alertAction'] = comp.alertAction
                      // this.flowchartData.operators[comp.UiId]['type']['nodePool'] = comp?.executionDetails?.nodepool
                      if (this.flowchartData.operators[comp.UiId]?.type?.eventType === 'dbsync') {
                        this.flowchartData.operators[comp.UiId].type.action = ''
                      }
                    }
                    for (const link of Object.keys(this.flowchartData.links)) {
                      if (this.flowchartData.operators[comp.UiId] && this.flowchartData.links[link].fromOperator === this.flowchartData.operators[comp.UiId].type.UiId) {
                        const toOperator = this.flowchartData.operators[this.flowchartData.links[link].toOperator];
                        if (toOperator.type?.eventType === 'dbsync') {
                          this.flowchartData.operators[this.flowchartData.links[link].toOperator].type.action = this.flowchartData.operators[comp.UiId].type.action;
                        }
                      }
                    }
                  }
                }
                this.ngFlowchartComponent.setFlowchartData(this.flowchartData, this.pipelineInfo?.pipelineId);
                this.WebsocketConnectORreConnect(id);
                if (Object.keys(this.flowchartData?.operators).length > 0) {
                  let leftPos = this.flowchartData.operators[Object.keys(this.flowchartData.operators)[0]].left;
                  let topPos = this.flowchartData.operators[Object.keys(this.flowchartData.operators)[0]].top;
                  Object.keys(this.flowchartData.operators).forEach(fcd => {
                    if (leftPos > this.flowchartData.operators[fcd].left) {
                      leftPos = this.flowchartData.operators[fcd].left;
                    }
                    if (topPos > this.flowchartData.operators[fcd].top) {
                      topPos = this.flowchartData.operators[fcd].top;
                    }
                  });
                }
                this.loaderSpinner = false;
                this.ngFlowchartComponent.autoSaveWorkflow();
                setTimeout(() => {
                  this.flowChartLoad = false;
                }, 5000);
              } else {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.pipeline_is_not_found`), 'Try Again!', {
                  type: 'error'
                });
                setTimeout(() => {
                  this.router.navigateByUrl('pipelines');
                }, 1500);
              }
            },
              error => {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.unable_to_get_pipeline_service`), 'Try Again!', {
                  type: 'error'
                });
                setTimeout(() => {
                  this.router.navigateByUrl('pipelines');
                }, 1500);
              }
            );
          } else {
            this.loaderSpinner = false;
          }
        } else {
          this.resetWorkflowEditor();
          this.loaderSpinner = false;
        }
      }, error => {
        this.loaderSpinner = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
        this.resetWorkflowEditor();
      });
  }

  private checkAndloadPipeline() {
    this.route.queryParams
      .subscribe(params => {
        if (params && params.hasOwnProperty('id') && params.id.trim() !== '') {
          this.clearWorkflow();
          this.getPipelineVersion(params.id);
          this.loadWorkflowByPipelineId(params.id);
          this.getPipelineById(params.id, true);
        } else {
          this.router.navigateByUrl('/pipelines');
        }
      });
  }

  ngOnInit() {
    this.sidebarValue = sessionStorage.getItem('sidebar')
    this.getNodes()
    this.navigatorLan = navigator.language
    this.initializeChartData();
    this.checkAndloadPipeline();
    this.getAllComponents();
    this.getUsersDetails()
    let id;
    this.route.queryParams.subscribe(params =>
      id = params.id
    );
    this.componentConfigurationService.setDPComponentConfig(id);
  }

  ngOnDestroy() {
    this.snackBarService.close();
    this.dialog.closeAll();
    this.socketCall = false;
    this.WebsocketConnectORreConnect();
    this.clearWorkflow();
  }

  getUsersDetails() {
    this.pipelineService.getUserPrivileges().subscribe(
      result => {
        if (result && result.userGroups) {
          this.users = result.userGroups.users;
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    )
  }
  WebsocketConnectORreConnect(id?): void {
    if (this.socketCall) {
      WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
      this.websocketcall((this.pipelineInfo ? this.pipelineInfo.pipelineId : id));
      // }
    } else {
      if (WebSocketinit) WebSocketinit.close();
    }
  }

  websocketcall(data?: any) {
    try {
      if (this.socketCall) {
        let StatusSocketCfg: any = {
          "key": data + '_status',
          "type": "add",
          "token": window.localStorage.bvz_token,
          "userinfo": window.sessionStorage.bvz_userid,
          "data": {}
        }
        let updateSocketCfg: any = {
          "key": data,
          "type": "add",
          "token": window.localStorage.bvz_token,
          "userinfo": window.sessionStorage.bvz_userid,
          "data": {}
        }
        let alertSocketCfg: any = {
          "key": data + '_alerts',
          "type": "add",
          "token": window.localStorage.bvz_token,
          "userinfo": window.sessionStorage.bvz_userid,
          "data": {}
        }
        WebSocketinit.onopen = function (event) {
          const handleSend = () => {
            if (WebSocketinit.readyState === WebSocket.OPEN) {
              WebSocketinit.send(JSON.stringify(StatusSocketCfg));
              WebSocketinit.send(JSON.stringify(updateSocketCfg));
              WebSocketinit.send(JSON.stringify(alertSocketCfg));
            } else {
              setTimeout(() => { handleSend() }, 1000)
            }
          };
          handleSend();
        };

        WebSocketinit.onmessage = (async (event) => {
          let datas = JSON.parse(event.data);
          if (datas.key.includes('_status')) {
            const $flowchart = $('#dp_flowchart');
            let flowchartData = $flowchart.flowchart('getData');
            for (const comp of Object.keys(flowchartData.operators)) {
              if (flowchartData.operators[comp].type.componentInstanceId === datas.instanceId) {
                switch (datas.message) {
                  case 'start':
                    this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
                      `pipelineAllData.snackBar.started_successfully`), "", { type: 'success' });
                    flowchartData.operators[comp].type.action = 'start';
                    flowchartData = this.setDbSyncBroder(flowchartData, comp, 'start');
                    break;
                  case 'stop':
                    this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
                      `pipelineAllData.snackBar.stopped_successfully`), "", { type: 'success' });
                    flowchartData.operators[comp].type.action = 'stop';
                    flowchartData = this.setDbSyncBroder(flowchartData, comp, 'stop');
                    break;
                  case 'running':
                    flowchartData.operators[comp].type.action = 'start';
                    break;
                  case 'inactive':
                    flowchartData.operators[comp].type.action = 'stop';
                    break;
                  default: break;
                }
              }
            }
            $flowchart.flowchart('setDBOperatorData', flowchartData);
          } else if (datas.key === data) {
            if (this.users && this.users.length > 0) {
              let user = this.users.find(user => user.id === parseInt(datas.updatedBy));
              if (user && user.userName) {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.pipeline_updated_by`) + ` ${user.userName}`, "", {
                  type: 'success',
                  verticalPosition: 'top',
                  horizontalPosition: 'center'
                });
                this.isUnsavedData = true;
                if (!this.isPromptShown) {
                  this.isPromptShown = true
                  const dialogConfiguration = {
                    title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
                    content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_you_want_to_refresh`),
                    action: 'refresh-pipeline',
                    reset: '*',
                    showClose: false
                  };
                  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
                    width: '380px',
                    data: dialogConfiguration,
                    disableClose: true
                  });

                  dialogRef.afterClosed().subscribe(result => {
                    if (result.success && result.action === 'refresh-pipeline') {
                      this.checkAndloadPipeline()
                    }
                    this.isPromptShown = false
                  })
                }
              }
            }
          } else if (datas.key.includes('_alerts')) {
            const $flowchart = $('#dp_flowchart');
            const flowchartData = $flowchart.flowchart('getData');
            for (const comp of Object.keys(flowchartData.operators)) {
              if (flowchartData.operators[comp].type.componentInstanceId === datas.instanceId) {
                switch (datas.alertAction) {
                  case 'failed':
                    this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
                      `pipelineAllData.snackBar.is_failed`), "", { type: 'success' });
                    flowchartData.operators[comp].type.alertAction = 'failed';
                    break;
                  case 'ignore':
                    this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
                      `pipelineAllData.snackBar.failure_ignored`), "", { type: 'success' });
                    flowchartData.operators[comp].type.alertAction = 'ignore';
                  case 'ignoreforever':
                    this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
                      `pipelineAllData.snackBar.failure_ignored`), "", { type: 'success' });
                    flowchartData.operators[comp].type.alertAction = 'ignoreforever';
                  default: break;
                }
              }
            }
            $flowchart.flowchart('setDBOperatorData', flowchartData);
          }
        });
        WebSocketinit.onclose = (async (evt) => {
          this.WebsocketConnectORreConnect();
        });
      }
    } catch (err) {
    }
  }

  setDbSyncBroder(flowchartData, comp, type) {
    for (const link of Object.keys(flowchartData.links)) {
      if (flowchartData.links[link].fromOperator === flowchartData.operators[comp].type.UiId) {
        const toOperator = flowchartData.operators[flowchartData.links[link].toOperator];
        if (toOperator.type?.eventType === 'dbsync') {
          flowchartData.operators[flowchartData.links[link].toOperator].type.action = type;
        }
      }
    }
    return flowchartData;
  }

  toggleLog() {
    this.openLogsPanel = !this.openLogsPanel;
    this.rightPanel = this.openLogsPanel ? 'open' : 'closed';
    if (this.navigatorLan === 'ar') {
      this.rightPanelStyle.right = this.rightPanel === 'open' ? '65.7rem' : '0px';
    } else {
      this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
    }
    this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
    this.propPannelWidth();
    this.logTabIndex = 0;
    this.finderPanel = false;
    this.componentPanel = false;
    if (this.openLogsPanel)
      this.refreshLogs();
  }

  toggleFinder() {
    this.finderPanel = !this.finderPanel;
    this.rightPanel = this.finderPanel ? 'open' : 'closed';
    this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
    this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
    this.propPannelWidth();
    this.openLogsPanel = false;
    this.componentPanel = false;
  }

  toggleComponentPanel() {
    this.searchComponent.setValue('');
    this.applyFilter('')
    this.componentPanel = !this.componentPanel;
    if(!this.logPanelvalue){
      this.componentPanel = false
    }
    this.rightPanel = this.componentPanel ? 'open' : 'closed';
    if (this.navigatorLan === 'ar') {
      this.rightPanelStyle.right = this.rightPanel === 'open' ? '65.7rem' : '0px';
    } else {
      this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
    }
    this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
    this.propPannelWidth();
    this.openLogsPanel = false;
    this.finderPanel = false;
    this.logPanelvalue = true
  }

  onUnselectComponent(event) {
    if ((event.action === 'operator-deselected' && this.selectedComponent && !this.selectedComponent.data.type.hasOwnProperty('isLink'))
      || (event.action === 'link-deselected' && this.selectedComponent &&
        !this.selectedComponent.data.type.hasOwnProperty('componentId'))) {
    } else {
      this.hideProperty = false;
    }
    if (this.selectedComponent) {
      const hidePropertyPanel = this.checkSaveChanges()
      if (hidePropertyPanel) {
        this.changeSplitArea('Bottom');
      }
      this.componentSelected = undefined;
      // const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
      // if (comp['success']) {
      //   const tempdata = sessionStorage.getItem('com.pipeline') || '';
      //   if (tempdata && tempdata !== 'null') {
      //     const dupData = JSON.parse(this.base64Service.decode(tempdata));
      //     let hidePropertyPanel = this.checkForSaveOldComponents(dupData);
      //     if (hidePropertyPanel) {
      //       this.changeSplitArea('Bottom');
      //     }
      //     this.componentSelected = undefined;
      //   }
      // }
    }
  }

  onDeleteLink(event) {
    if (event.action === 'link-deleted') {
      this.hideProperty = true;
      this.changeSplitArea('Bottom');
      const link = this.editorService.getLinkDataById(event.linkid);
      if (link['success'] && !this.updateSharedEventRecord) {
        let operator = this.editorService.getOperator(link['data'].fromOperator);
        if (this.previousDeletedComponentId) {
          if ((this.previousDeletedComponentId == link['data'].fromOperator) &&
            operator &&
            operator.type.eventName &&
            this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
            delete this.sharedEventRecord[operator.type.eventName];
          } else if (operator && operator.type && operator.type.eventName && this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
            this.sharedEventRecord[operator.type.eventName] = this.sharedEventRecord[operator.type.eventName] - 1;
          }
        } else if (operator && operator.type && operator.type.eventName && this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
          this.sharedEventRecord[operator.type.eventName] = this.sharedEventRecord[operator.type.eventName] - 1;
        }
        const linkId = link['data'].fromOperator;
        this.editorService.removeInOutBinding(link['data']);
        this.editorService.setJoinMetaData(linkId);
      }
      this.updateSharedEventRecord = false;
      this.previousDeletedComponentId = undefined;
    }
  }

  onComponentSelect(component) {
    this.componentSelected = component.id;
    let hideSaveDialog = true;
    if (component.data.type.componentId === 'comp_15318103848991875' &&
      component.misc.inputComponents.length > 0 &&
      Object.keys(component.data.properties.inputs).length !== component.misc.inputComponents.length) {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.connect_event_to_component`), 'Try Again!', { type: 'error' });
      component.onReturn(false);
      return false;
    }
    // this.propertyPanel.nativeElement.scrollTop = 0;
    if ((component.data.type.componentId === 'comp_15429708103189102' ||
      component.data.type.componentId === 'comp_15456250333401748' ||
      component.data.type.componentId === 'comp_17361568916223939' ||
      component.data.type.componentId === 'comp_15596271157114932') &&
      Object.keys(component.data.properties.outputs).length > 1 &&
      Object.keys(component.data.properties.outputs).length !== component.misc.outputComponents.length) {
      let snackbarRef = this.snackBar.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.connect_event_to_component`), 'Remove Event', {
        duration: 5000,
        horizontalPosition: "center",
        panelClass: ["dp-toast-warning"],
        verticalPosition: "top"
      });
      snackbarRef.onAction().subscribe(() => {
        this.selectedComponent = component;
        this.removeFlowChartLink();
      });
      component.onReturn(false);
      return false;
    }
    if (this.selectedComponent) {
      hideSaveDialog = this.checkSaveChanges();
      if (!hideSaveDialog) {
        component.onReturn(false);
      }
      // const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
      // if (comp['success']) {
      //   const tempdata = sessionStorage.getItem('com.pipeline') || '';
      //   if (tempdata && tempdata !== 'null') {
      //     let dupData = JSON.parse(this.base64Service.decode(tempdata));
      //     hideSaveDialog = this.checkForSaveOldComponents(dupData);
      //     if (hideSaveDialog) {
      //       this.selectedComponent = component;
      //       if (dupData) {
      //         dupData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
      //         if (dupData) {
      //           this.selectedComponent['data']['type']['componentInstanceId'] = dupData.data.data.componentInstanceId;
      //         }
      //       } else {
      //         this.selectedComponent['data']['changeFlag'] = true;
      //       }
      //     } else {
      //       component.onReturn(false);
      //     }
      //   }
      // } else {
      //   hideSaveDialog = this.checkForSaveNewComponents()
      // }
    }
    if (hideSaveDialog) {
      this.selectedComponent = component;
      this.savePipelineFlag = false;
      this.notifyService.notifyElement(component);
      this.hideProperty = false;
      this.changeSplitArea('Bottom');
      setTimeout(() => {
        this.changeSplitArea('Center');
      }, 500);
      if (this.openLogsPanel)
        this.toggleLog();
      if (component.hasOwnProperty('onReturn')) {
        component.onReturn(true);
      }
    }
  }

  checkForSaveNewComponents(actionType?: string) {
    const uiFlowchart = JSON.parse(sessionStorage.getItem('ui.flowchart'))
    const isTask = uiFlowchart.operators.hasOwnProperty(this.selectedComponent.id)
    const currentComponent = JSON.parse(sessionStorage.getItem('currentComponent'));
    if (isTask && currentComponent && currentComponent.id === this.selectedComponent.id &&
      this.selectedComponent && this.selectedComponent?.data?.type?.componentId &&
      !this.selectedComponent?.data?.type?.componentInstanceId &&
      this.propertyComponentComponent &&
      this.propertyComponentComponent.isDynamicFormValid &&
      this.propertyComponentComponent.isAdvancedFormValid &&
      this.propertyComponentComponent.isScriptValid &&
      this.propertyComponentComponent.isValidationSuccess) {
      const dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedComponent.title + ' ?',
        actionType,
        action: 'save-metainfo',
        reset: 'discard-metainfo',
        showClose: false
      };
      this.confirmationDialog(dialogConfiguration);
      return false;
    } else {
      return true;
    }
  }

  checkForSaveOldComponents(dupData, actionType?: string) {
    if (dupData && this.selectedComponent) {
      const previousData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
      const formData = JSON.parse(sessionStorage.getItem('currentComponent'));
      if (formData && previousData && formData?.id === previousData?.id) {
        this.helperService.removeKeyFromObject(formData.basicInfo.componentMetaData, 'undefined');
        const data = { formData: {}, component: {} };
        data['formData']['metaInfo'] = formData.basicInfo.componentMetaData;
        data['component']['componentId'] = formData.componentId;
        data['component']['componentType'] = previousData.data.data.componentType;
        data['component']['componentGroup'] = previousData.data.uiJson.data.type.componentGroup;
        if (formData.advancedDynamicInfo && Object.keys(formData.advancedDynamicInfo).length > 0) {
          data['formData']['metaInfo']['hasMultiInOut'] = formData.advancedDynamicInfo.hasMultiInOut;
          data['formData']['metaInfo']['multiInOut'] = formData.advancedDynamicInfo.inputsConfiguration;
        }
        const compData = this.metaGeneratorService.generate(data);
        this.helperService.removeUndefinedFromObject(compData);
        formData.basicInfo?.batchWindow ? formData.basicInfo?.batchWindow : formData.basicInfo.batchWindow = ''
        if ((previousData && formData.componentId === previousData.data.data.componentId) &&
          (formData.id === previousData.id) &&
          (!_.isEqual(compData['data'], previousData['data']['data'].componentMetaData)) ||
          // (formData.basicInfo.batchWindow !== null && formData.basicInfo.batchWindow !== previousData.data.data.batchWindow) ||
          formData.basicInfo.pipelineType != previousData.data.data.invocationMethodType ||
          formData.basicInfo?.failoverEvent != previousData.data.data?.onFailure ||
          formData.basicInfo?.batchWindow != previousData.data.data?.batchWindow ||
          formData.basicInfo?.isDynamicAllocationEnabled != previousData.data.data?.isDynamicAllocationEnabled ||
          formData.basicInfo?.componentDesc != previousData.data.data?.componentDesc ||
          (formData.basicInfo?.deploymentType === 'spark' && formData.basicInfo?.partitioningFactor != previousData.data.data?.partitioningFactor) ||
          (this.propertyComponentComponent && this.propertyComponentComponent.confChanged)
        ) {
          if (formData.componentId === 'comp_15397756183951040' && compData['data']['scriptName'] === previousData['data']['data']['componentMetaData']['scriptName']) {
            // only checking if data prep script runner script name is changed...
          } else if ((formData.componentId === 'comp_15415736045820945' || formData.componentId === 'comp_154157360458209451') && formData['dynamicInfo']['pythonmodelName'] === previousData['data']['data']['componentMetaData']['pythonmodelId']) {
            //only checking if python model name is changed..
          } else if (formData.componentId === 'comp_154157360458209459' && formData['dynamicInfo']['pythonmodelName'] === previousData['data']['data']['componentMetaData']['pythonmodelName']) {
            //only checking if python custom script is changed..
          } else if (formData.componentId === 'comp_15319949641608234' && formData['dynamicInfo']['rmodelName'] === previousData['data']['data']['componentMetaData']['rmodelId']) {
            //only checking if python model name is changed..
          } else if (formData.componentId === 'comp_15319949680635820' && formData['dynamicInfo']['sparkmodelName'] === previousData['data']['data']['componentMetaData']['sparkmodelName']) {
            //only checking if python model name is changed..
          } else if (formData.componentId === 'comp_16449201586344539' || formData.componentId === 'comp_16497625128304504') {
            //not checking for ds model runner.
          } else if ((formData.componentId === 'comp_16738668355077191' && (this.findChangedKeys(compData['data'], previousData['data']['data'].componentMetaData) === 'badRecordsEvent')) || (formData.componentId === 'comp_17385927532235290' && (this.findChangedKeys(compData['data'], previousData['data']['data'].componentMetaData) === 'badRecordsEvent'))) {
            //not checking for badRecordsEvent in schema validator.
          }
          else {
            const dialogConfiguration = {
              title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
              content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedComponent.title + ' ?',
              actionType,
              action: 'save-metainfo',
              reset: 'discard-metainfo',
              showClose: false
            };
            this.confirmationDialog(dialogConfiguration);
            sessionStorage.removeItem('currentComponent');
            return false;
          }
        }
        return true;
      }
      return true;
    } else {
      return true;
    }
  }

  findChangedKeys(obj1, obj2) {
    const changedKeys = [];
    for (const key in obj1) {
      if (obj1.hasOwnProperty(key) && obj2.hasOwnProperty(key) && obj1[key] !== obj2[key]) {
        changedKeys.push(key);
      }
    }
    return changedKeys ? changedKeys[0] : '';
  }

  // openCloseCompPanel() {
  //   this.compPanel = (this.compPanel === 'open' ? 'closed' : 'open');
  //   if (this.compPanel === 'closed') {
  //     this.compPanelStyle['margin-left'] = '0px';
  //     if (this.ngFlowchartComponent) {
  //       this.ngFlowchartComponent.leftPadding = '0rem';
  //     }
  //     setTimeout(() => {
  //       this.showOpenCompPanel = true
  //       if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft && this.screenSize === 'Top') {
  //         this.propertyComponentComponent.nameMarginLeft = '1.9rem';
  //       }
  //     }, 100);
  //   } else {
  //     this.compPanelStyle['margin-left'] = '5px';
  //     if (this.ngFlowchartComponent) {
  //       this.ngFlowchartComponent.leftPadding = '18.4rem';
  //     }
  //     setTimeout(() => {
  //       if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft)
  //         this.propertyComponentComponent.nameMarginLeft = '0rem';
  //     }, 100);
  //     this.showOpenCompPanel = false
  //   }
  // }

  propPannelWidth() {
    if (this.rightPanel === 'open') {
      {
        this.propPanelStyle.width = `calc(100% - (${.5}rem + ${this.boxWidth23 + .2}rem))`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `${.2}rem` : `${this.boxWidth23 + .2}rem`;
        this.propPanelStyle.right = this.navigatorLan === 'ar' ? `${.2}rem` : `${this.boxWidth23 + .2}rem`
      }
    } else if (this.rightPanel === 'closed') {
      {
        this.propPanelStyle.width = `calc(100% - ${.5}rem)`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `${.2}rem` : '0';
        this.propPanelStyle.right = this.navigatorLan === 'ar' ? `${.2}rem` : `0`
      }
    } else if (this.rightPanel === 'open') {
      {
        this.propPanelStyle.width = `calc(100% - ${this.boxWidth23 + .5}rem)`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `0` : `${this.boxWidth23 + .2}rem`;
        this.propPanelStyle.right = this.navigatorLan === 'ar' ? '0' : `${this.boxWidth23 + .2}rem`
      }
    } else {
      {
        this.propPanelStyle.width = `100%`;
        this.propPanelStyle.left = `0`;
        this.propPanelStyle.right = `0`
      }
    }
  }

  zoomIn(e) {
    this.ngFlowchartComponent.zoomIn(e);
    this.possibleZooms = this.ngFlowchartComponent.possibleZooms
    this.currentZoom = this.ngFlowchartComponent.currentZoom
  }

  zoomOut(e) {
    this.ngFlowchartComponent.zoomOut(e);
    this.possibleZooms = this.ngFlowchartComponent.possibleZooms
    this.currentZoom = this.ngFlowchartComponent.currentZoom
  }

  splitpropertypanel(screenSize) {
    let isChanges = true
    if (screenSize === 'Bottom') {
      isChanges = this.checkSaveChanges();
    }
    if (isChanges) {
      this.changeSplitArea(screenSize);
    }
  }

  changeSplitArea(screenSize) {
    this.screenSize = screenSize;
    this.propPannelWidth();
    switch (screenSize) {
      case 'Top': {
        this.propPanelStyle.height = 'calc(100vh - 92px)';
        this.propPanelStyle.display = 'block';
        this.showArea2 = false;
        setTimeout(() => {
          if (this.showOpenCompPanel) {
            this.propertyComponentComponent.nameMarginLeft = '1.9rem';
          } else {
            this.propertyComponentComponent.nameMarginLeft = '0rem';
          }
        }, 100);
        break;
      }
      case 'Bottom': {
        this.propPanelStyle.height = '0px';
        this.propPanelStyle.display = 'none';
        this.showArea2 = true;
        break;
      }
      case 'Center': {
        this.propPanelStyle.height = '60vh';
        this.propPanelStyle.display = 'block';
        this.showArea2 = false;
        setTimeout(() => {
          if (this.propertyComponentComponent) {
            this.propertyComponentComponent.nameMarginLeft = '0rem';
          }
        }, 100);
        break;
      }
    }
  }

  onDragProgress(event) {
    if (event.sizes[0] > 96) {
      this.changeSplitArea('Bottom');
    }
    if (event.sizes[1] > 96) {
      this.changeSplitArea('Top');
    }
  }

  deleteSelectedItem(selectedComponent): void {
    /** Delete component and link */
    this.changeSplitArea('Bottom');
    this.ngFlowchartComponent.deleteSelected();
    this.editorService.deleteComponent(selectedComponent.id);
    this.hideProperty = true;
    this.savePipelineFlag = false;
  }

  onSaveEventProperty(event) {
    this.selectedEvent = event;
    this.ngFlowchartComponent.renameSelectedEvent(event);
    this.checkConnectionService = false;
    this.updatePipeline();
    setTimeout(() => {
      this.checkConnectionService = true;
    }, 2000);
  }

  private getWorkflowJson(pipelineId: string) {
    return {
      pipelineId: pipelineId,
      workFlowJson: this.editorService.getWorkflowJson(),
      spaceKey: sessionStorage.getItem("bvz_spacekey")
    };
  }

  processPipelineSaveResult(savePipeline) {
    this.pipelineInfo = savePipeline['data'];
    sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
    const lStorage = JSON.parse(sessionStorage['ui.flowchart']);
    const componentList = this.pipelineInfo['components'];
    for (const comp of componentList) {
      if (lStorage.operators[comp.UiId] && lStorage.operators[comp.UiId].type) {
        lStorage.operators[comp.UiId].type.action = comp.action;
        lStorage.operators[comp.UiId].type.isComponentScheduled = comp.isComponentScheduled;
        lStorage.operators[comp.UiId].type.invocationMethodType = comp.invocationMethodType;
        lStorage.operators[comp.UiId].type.componentInstanceId = comp.componentInstanceId;
        lStorage.operators[comp.UiId].type.gUid = comp.gUid;
        lStorage.operators[comp.UiId].type.scheduleTime = comp?.componentScheduledDetails?.scheduleTime ? comp.componentScheduledDetails.scheduleTime : '' 
        lStorage.operators[comp.UiId].type.timeZone = comp?.componentScheduledDetails?.timeZone ? comp.componentScheduledDetails.timeZone : '' 
        lStorage.operators[comp.UiId].type.timeZoneString = comp?.componentScheduledDetails?.timezoneString ? comp.componentScheduledDetails.timezoneString : ''
      }
    }
    sessionStorage.setItem('ui.flowchart', JSON.stringify(lStorage));
    let data = sessionStorage.getItem('com.pipeline') || '';
    if (data && data !== 'null') {
      data = this.base64Service.decode(data);
      const cpData = JSON.parse(data);
      for (const comp of cpData) {
        if (lStorage.operators[comp.id] && lStorage.operators[comp.id]) {
          comp.data.data.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
          comp.data.uiJson.data.type.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
          comp.data.uiJson.data.type.gUid = lStorage.operators[comp.id].type.gUid;
          comp.data.uiJson.data.type.isComponentScheduled = lStorage.operators[comp.id].type.isComponentScheduled;
          comp.data.uiJson.data.type.action = lStorage.operators[comp.id].type.action;
          comp.data.data.action = lStorage.operators[comp.id].type.action;
          comp.data.data.gUid = lStorage.operators[comp.id].type.gUid;
          comp.data.data.timeZone = lStorage.operators[comp.id].type.timeZone ? lStorage.operators[comp.id].type.timeZone : '';
          comp.data.data.timeZoneString = lStorage.operators[comp.id].type.timeZoneString ? lStorage.operators[comp.id].type.timeZoneString : ''
          comp.data.data.scheduleTime = lStorage.operators[comp.id].type.scheduleTime ? lStorage.operators[comp.id].type.scheduleTime : '' 
        }
        if (comp.data.data.changeFlag) {
          delete comp.data.data.changeFlag;
        }
      }
      const $flowchart = $('#dp_flowchart');
      const flowchartData = $flowchart.flowchart('getData');
      for (const comp of Object.keys(flowchartData.operators)) {
        if (lStorage.operators[comp] && lStorage.operators[comp].type) {
          flowchartData.operators[comp].type.componentInstanceId = lStorage.operators[comp].type.componentInstanceId;
          flowchartData.operators[comp].type.gUid = lStorage.operators[comp].type.gUid;
          flowchartData.operators[comp].type.action = lStorage.operators[comp].type.action;
          flowchartData.operators[comp].type.invocationMethodType = lStorage.operators[comp].type.invocationMethodType;
        }
        if (flowchartData.operators[comp].type.eventType === 'dbsync') {
          flowchartData.operators[comp].type.action = ''
        }
        for (const link of Object.keys(flowchartData.links)) {
          if (flowchartData.links[link].fromOperator === flowchartData.operators[comp].type.UiId) {
            const toOperator = flowchartData.operators[flowchartData.links[link].toOperator];
            if (toOperator.type?.eventType === 'dbsync') {
              flowchartData.operators[flowchartData.links[link].toOperator].type.action = flowchartData.operators[comp].type.action;
            }
          }
        }
      }
      $flowchart.flowchart('setDBOperatorData', flowchartData);
      sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(cpData)));
      this.editorService.setPipelineComponentsData();
    }
    this.changeSplitArea('Bottom');
    this.savePipelineFlag = true;
    if (sessionStorage.getItem('com.pipeline') && sessionStorage.getItem('com.pipeline') !== 'null' && sessionStorage.getItem('com.pipeline') !== '{}') {
      this.workflowService.updateWorkflow(this.getWorkflowJson(this.pipelineInfo.pipelineId)).subscribe(workFlow => {
        if (workFlow.success) {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pipeline_updation_success`), '', {
            type: 'success'
          });
        } else {
          this.snackBarService.open(workFlow.message, '', {
            type: 'success'
          });
        }
      })
    }
    this.getPipelineById(this.pipelineInfo.pipelineId);
  }

  private invokePipelineCreation(body: IPipeline, type: string, navigate?) {
    this.activatePipelineIcon = true;
    this.compSaveDiff = [];
    forkJoin({
      savePipeline: this.pipelineService[type](body),
      saveWorkFlow: this.workflowService.updateWorkflow(this.getWorkflowJson(body.pipelineId))
    })
      .subscribe(({ savePipeline, saveWorkFlow }) => {
        if (savePipeline['success'] && (saveWorkFlow || '')['success'] &&
          savePipeline['message'] !== 'Operation denied' && (saveWorkFlow || '')['message'] !== 'Operation denied') {
          this.processPipelineSaveResult(savePipeline);
          this.componentConfigurationService.setDPComponentConfig(this.pipelineInfo.pipelineId);
          if (this.newVersions) {
            this.getPipelineVersion(this.pipelineInfo.pipelineId)
          }
          this.updateLoader = false;
          if (navigate) {
            setTimeout(() => {
              this.router.navigateByUrl(`/${this.urlNavigate}`)
            }, 500);
          }
        } else {
          if (savePipeline['message'] === 'Operation denied' || (saveWorkFlow || '')['message'] === 'Operation denied') {
            sessionStorage.clear();
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
              type: 'error'
            });
            this.updateLoader = false;
            setTimeout(() => {
              this.router.navigateByUrl('pipelines');
            }, 1000);
          } else {
            const msg = `${!saveWorkFlow.success ? saveWorkFlow?.message : ''} ${(!saveWorkFlow.success && !savePipeline['success']) ? ' & ' : ''} ${!savePipeline['success'] ? savePipeline['message'] : ''}`
            this.snackBarService.open(msg, 'Please try again!', {
              type: 'error'
            });
            this.updateLoader = false;
            this.savePipelineFlag = false;
          }
        }
        if (this.updateActivateLoader) {
          this.activateDeactivatePipeline()
          this.updateActivateLoader = false;
        }

      }, error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
        this.savePipelineFlag = false;
        this.updateLoader = false;
      });
  }

  checkSaveChanges(changeType = '') {
    let saveChange = true;
    if (this.selectedComponent) {
      const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
      if (comp.success) {
        const tempdata = sessionStorage.getItem('com.pipeline') || '';
        if (tempdata && tempdata !== 'null') {
          const dupData = JSON.parse(this.base64Service.decode(tempdata));
          saveChange = this.checkForSaveOldComponents(dupData, changeType);
        }
      } else {
        saveChange = this.checkForSaveNewComponents(changeType);
      }
    }
    return saveChange;
  }

  updatePipeline(navigate = false) {
    if (this.propertyComponentComponent && this.propPanelStyle.display === 'block' && this.selectedComponent) {
      const saveChanges = this.checkSaveChanges('update');
      if (!saveChanges) {
        return;
      }
    }
    this.updateLoader = true;
    this.pipelineService.getPipelineById(this.pipelineInfo.pipelineId).subscribe(
      res => {
        if (res && res.hasOwnProperty('success') && res['success']) {
          this.pipelineInfo = res.data;
          if (this.pipelineInfo && this.pipelineInfo != null && this.pipelineInfo.pipelineId) {
            this.updateLoader = true;
            const components = this.editorService.getAllComponentMetadata();
            if (components) {
              for (let i = 0; i < components.length; i++) {
                const e = components[i];
                const compIdx = this.pipelineInfo.components.findIndex(c => c.UiId === e.UiId);
                e.alertAction = compIdx > -1 ? this.pipelineInfo.components[compIdx].alertAction : '';
                if (!e['inEvent']) {
                  e['inEvent'] = '';
                }
                /*checking if the component has changes so as to change the action to 'refresh' and add component instance id*/
                if (this.pipelineInfo.isRunning) {
                  if (e.invocationMethodType === 'batch') {
                    e.action = compIdx > -1 ? this.pipelineInfo.components[compIdx].action : 'stop';
                  } else {
                    e.action = 'start';
                  }
                } else {
                  e.action = 'stop';
                }
                delete e.changeFlag;
                /** Now not checking precondition. Once server side implements that we need to
                 * check 'preConditionCheck' true or false.
                 */
                if (e.hasOwnProperty('preConditionCheck')) {
                  e['preConditionCheck'] = 'None';
                }
                if (e.componentMetaData && e.componentMetaData.partitionColumns) {
                  if (typeof (e.componentMetaData.partitionColumns[0]) === 'object') {
                    let tempPCObj = [];
                    e.componentMetaData.partitionColumns.forEach(pc => tempPCObj.push(pc.name));
                    e.componentMetaData.partitionColumns = tempPCObj;
                  }
                }
                if (e.componentMetaData && e.componentMetaData.writerPartitionKey) {
                  if (typeof (e.componentMetaData.writerPartitionKey[0]) === 'object') {
                    let tempPCObj = [];
                    e.componentMetaData.writerPartitionKey.forEach(pc => tempPCObj.push(pc.name));
                    e.componentMetaData.writerPartitionKey = tempPCObj;
                  }
                }
              };
            }
            const body: IPipeline = {
              pipelineId: this.pipelineInfo.pipelineId,
              pipelineDefinition: {
                name: this.pipelineInfo.pipelineDefinition.name,
                desc: this.pipelineInfo.pipelineDefinition.desc,
              },
              enableLogs: this.pipelineInfo.enableLogs,
              logDestinationType: this.pipelineInfo.logDestinationType,
              logType: this.pipelineInfo.logType,
              resourceLimit: this.pipelineInfo.resourceLimit || 'medium',
              components: components || [],
              createdFrom: 1,
              spaceKey: sessionStorage.getItem('bvz_spacekey'),
              isBatchPipeline : this.pipelineInfo.isBatchPipeline || false,
              scheduleAsBatch : this.pipelineInfo.isBatchPipeline ? {} : null
            };
            if(this.pipelineInfo.isBatchPipeline){
              body['scheduleAsBatch'] = {
                scheduleTime: this.pipelineInfo?.scheduleAsBatch['scheduleTime'],
                timezoneString: this.pipelineInfo?.scheduleAsBatch['timezoneString'],
                timeZone: this.pipelineInfo?.scheduleAsBatch['timeZone'],
              }
            }
            const uiFlowChart = sessionStorage.getItem('ui.flowchart');
            const operators = JSON.parse(uiFlowChart).operators;
            let missingMetaInfo = []
            if (operators) {
              for (const [v1, v2] of Object.entries(operators)) {
                if (v2['type']['invocationMethodType']) {
                  if (components && components.length > 0) {
                    const idx = components.findIndex(c => c.UiId === v1)
                    if (idx === -1) {
                      missingMetaInfo.push(v2['properties']['title'])
                    }
                  } else {
                    missingMetaInfo.push(v2['properties']['title'])
                  }
                }
              }
            }
            if (missingMetaInfo && missingMetaInfo.length > 0) {
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.meta_Information_is_missing_for`) + ` ${missingMetaInfo.toString()}`, '', { type: 'error' });
              this.updateLoader = false;
            } else if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
              this.comPipelineUpdate(body, navigate);
            } else {
              this.invokePipelineCreation(body, 'updatePipeline', navigate);
            }
          }
        } else {
          this.updateLoader = true;
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.unable_to_get_Pipeline_service`), 'Try again!', { type: 'error' });
        }
      }, err => {
        this.updateLoader = true;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.unable_to_get_Pipeline_service`), 'Try again!', { type: 'error' });
      })

  }
  private comPipelineUpdate(body, navigate?) {
    this.editorService.saveComponentsToStorage()
    if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_update_workflow_Please_try_again`), '', { type: 'error' });
      this.updateLoader = false;
    } else {
      this.invokePipelineCreation(body, 'updatePipeline', navigate);
    }
  }
  private invokePipelineDeletion() {
    if (this.pipelineInfo && this.pipelineInfo != null && this.pipelineInfo.pipelineId) {
      this.pipelineService.deletePipeline(this.pipelineInfo.pipelineId).subscribe(
        result => {
          if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.pipeline_deleted`), '', { type: 'success' });
          } else {
            if (result['message'] === 'Operation denied') {
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
                type: 'error'
              });
            } else {
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.error_Service_not_responding`), 'Try Again!', { type: 'error' });
            }
          }
        },
        error => {
          if (error && error.error.message) {
            this.snackBarService.open(error.error.message, 'Try Again!', { type: 'error' });
          } else {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
          }
        }
      );
    }
  }

  deletePipeline() {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
      content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_delete_pipeline`),
      action: 'delete-pipeline',
      reset: '-',
      showClose: false
    };
    this.confirmationDialog(dialogConfiguration);
  }

  activateDeactivatePipeline(showSnackBarMsg = true) {
    this.pipelineService.activeOrDeactivatePipeline(this.pipelineInfo).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
          const successMessage = (this.pipelineInfo.isRunning) ? this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pipeline_deactivated`) : this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.pipeline_activated`);
          if (showSnackBarMsg) {
            this.snackBarService.open(successMessage, '', { type: 'success' });
          }
          this.activateLoader = false
          this.pipelineInfo = result.data;
          if (this.pipelineInfo?.isRunning) {
            !this.openLogsPanel ? this.toggleLog() : '';
            this.logTabIndex = 1;
            if (this.advanceLogPanelComponent) {
              this.advanceLogPanelComponent.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId)
            }
          }
          sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
          const lStorage = JSON.parse(sessionStorage['ui.flowchart']);
          const componentList = this.pipelineInfo['components'];
          for (const comp of componentList) {
            lStorage.operators[comp.UiId].type.action = comp.action;
            lStorage.operators[comp.UiId].type.componentInstanceId = comp.componentInstanceId;
          }
          sessionStorage.setItem('ui.flowchart', JSON.stringify(lStorage));
          this.editorService.setAllComponentMetadataActions(lStorage.operators);
          let data = sessionStorage.getItem('com.pipeline') || '';
          if (data && data !== 'null') {
            data = this.base64Service.decode(data);
            const cpData = JSON.parse(data);
            for (const comp of cpData) {
              comp.data.data.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
              comp.data.data.action = lStorage.operators[comp.id].type.action;
            }
            sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(cpData)));
            const $flowchart = $('#dp_flowchart');
            const flowchartData = $flowchart.flowchart('getData');
            for (const comp of Object.keys(flowchartData.operators)) {
              flowchartData.operators[comp].type.componentInstanceId = lStorage.operators[comp].type.componentInstanceId;
              flowchartData.operators[comp].type.action = lStorage.operators[comp].type.action;
              flowchartData.operators[comp].type.invocationMethodType = lStorage.operators[comp].type.invocationMethodType;
              if (flowchartData.operators[comp].type.eventType === 'dbsync') {
                flowchartData.operators[comp].type.action = ''
              }
              for (const link of Object.keys(flowchartData.links)) {
                if (flowchartData.links[link].toOperator === flowchartData.operators[comp].type.UiId) {
                  const fromOperator = flowchartData.operators[flowchartData.links[link].fromOperator];
                  if (flowchartData.operators[comp].type?.eventType === 'dbsync') {
                    flowchartData.operators[comp].type.action = lStorage.operators[fromOperator.type.UiId].type.action;
                  }
                }
              }
            }
            $flowchart.flowchart('setDBOperatorData', flowchartData);
          }
          this.setPipelineTitle(this.pipelineInfo);
        } else {
          if (result['message'] === 'Operation denied') {
            sessionStorage.clear();
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
              type: 'error'
            });
            setTimeout(() => {
              this.router.navigateByUrl('pipelines');
            }, 1000);
          } else {
            const resultObject = (result && result.hasOwnProperty('message')) ?
              { message: result.message, action: '' } : {
                message: this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.error_Service_not_responding`), action: 'Try Again!'
              };
            if (showSnackBarMsg) {
              this.snackBarService.open(resultObject.message, resultObject.action, { type: 'error' });
            }
            this.activateLoader = false
            this.checkAndloadPipeline();
          }
        }
      },
      error => {
        if (showSnackBarMsg) {
          this.activateLoader = false
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
      }
    );
  }

  activateOrDeactivatePipeline() {
    if (this.compSaveDiff && this.compSaveDiff.length && !this.pipelineInfo.isRunning) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'update&change-status',
        content: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.pipeline_is_not_updated_Do_you_want_to_update_and_activate_Pipeline`
        ),
        reset: 'discard-update-status',
        showClose: false
      };
      this.confirmationDialog(dialogConfiguration);
    } else if (this.pipelineInfo != null && this.pipelineInfo.hasOwnProperty('pipelineId')) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'activate/deactivate-pipeline',
        reset: '*',
        showClose: false
      };
      if (this.pipelineInfo.isRunning) {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_deactivate_pipeline`
        )
      } else {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_activate_pipeline`
        )
      }
      this.confirmationDialog(dialogConfiguration);
    }
  }

  private generateComponentMeta(basic: any, metadata: any) {
    const component = this.selectedComponent.data.type;
    if (this.selectedComponent.data.type.UiId !== this.selectedComponent.id) {
      this.selectedComponent.data.type.UiId = this.selectedComponent.id;
    }
    const data: IPipelineComponent = {
      componentId: component.componentId,
      UiId: component.UiId,
      componentInstanceId: component.componentInstanceId,
      displayName: component.name,
      deploymentType: component.deploymentType,
      containerImageName: component.imageName,
      containerImageVersion: component.version,
      componentType: component.componentType,
      invocationMethodType: basic.pipelineType,
      componentDesc: basic.componentDesc,
      preConditionCheck: basic.preConditionCheck || 'None',
      isScheduled: basic.isSchedule || false,
      cronExpression: basic.cronExpression || '',
      imagePullSecretRefs: [],
      action: (component.action) ? component.action : 'stop',
      isDeploy: true,
      inEvent: '',
      onSuccess: '',
      alertAction: component.alertAction || '',
      onFailure: basic.failoverEvent || '',
      batchWindow: basic.batchWindow ? basic.batchWindow.toString() : '',
      outEvent: [],
      componentMetaData: metadata,
      isDynamicAllocationEnabled: basic.isDynamicAllocationEnabled ? basic.isDynamicAllocationEnabled : false,
      isComponentScheduled: basic.isComponentScheduled,
      ...(basic.isComponentScheduled && {
    componentScheduledDetails: {
      scheduleTime: basic.triggerCron,
      timeZone: basic.timeZone,
      timezoneString: basic.timeZoneString
    }
  })
    };
    // if(basic?.nodePool){
    //   data.executionDetails = Object.keys(basic?.nodePool).length !== 0 ? {} : null;
    //     if(Object.keys(basic?.nodePool).length !== 0){
    //       let dataNode = { [basic?.nodePool.key]: basic?.nodePool.value }
    //       data.executionDetails.nodepool = dataNode ?? ""
    //      }
    // }
    if (basic.pipelineType === 'batch') {
      data['gracePeriod'] = basic.gracePeriod ? basic.gracePeriod.toString() : '60';
    } else {
      delete data['gracePeriod'];
    }
    if (basic.deploymentType === 'spark') {
      data['partitioningFactor'] = basic.partitioningFactor ? parseInt(basic.partitioningFactor) : 1;
    } else {
      delete data['partitioningFactor'];
    }
    return {
      uiJson: this.selectedComponent,
      data: data
    };
  }

  changeFlowChart(ev) {
    const event = {
      "componentId": this.selectedComponent.id,
      "inputCount": ev.in,
      "outputCount": ev.out
    };
    this.changeSplitArea('Bottom');
    this.ngFlowchartComponent.inOutChange(event);
    sessionStorage.setItem(this.selectedComponent.id + '_basicInfo', JSON.stringify(this.propertyComponentComponent.basicInfoForm.value));
  }

  changeOperatorColor(ev) {
    this.ngFlowchartComponent.changeColor(ev);
  }
  changeInputFlowChart(ev) {
    const event = {
      "componentId": this.selectedComponent.id,
      "inputCount": ev.in,
      "outputCount": ev.out
    };
    this.ngFlowchartComponent.inOutChange(event);
  }

  removeFlowChartLink() {
    const $flowchart = $('#dp_flowchart');
    const flowchartData = $flowchart.flowchart('getData');
    const inCount = Object.keys(flowchartData.operators[this.selectedComponent.id].properties.inputs).length;
    const outCount = Object.keys(flowchartData.operators[this.selectedComponent.id].properties.outputs).length;
    const event = {
      "componentId": this.selectedComponent.id,
      "inputCount": inCount,
      "outputCount": outCount - 1
    };
    this.changeSplitArea('Bottom');
    this.ngFlowchartComponent.inOutChange(event);
    this.propertyComponentComponent.changeProperty(event.outputCount);
  }

  deleteLinkWithIndex(ev) {
    const event = {
      "componentId": this.selectedComponent.id,
      "index": ev,
    };
    this.ngFlowchartComponent.deleteIndex(event);
  }

  confChangedEvent(ev) {
    if (this.pipelineInfo.isRunning) {
      const components = this.editorService.getAllComponentMetadata();
      components.forEach(cp => {
        if (cp.componentId === ev.componentId && cp.action === 'start') {
          cp.changeFlag = true;
        }
      });
      this.updatePipeline();
    }
  }

  compActionEvent(ev, isClear = false) {
    const components = this.editorService.getAllComponentMetadata();
    let componentChanged = components.find(comp => comp.componentId === ev.componentId);
    componentChanged.action = (componentChanged.action === 'start' ? 'stop' : 'start');
  }

  getPropertyFormData(ev: IFormData) {
    const data = {
      component: <IComponent>this.selectedComponent.data.type,
      formData: ev
    };
    const metaData = this.metaGeneratorService.generate(data);
    if (metaData.success) {
      const pipelineComponentData = this.generateComponentMeta(ev.basicInfo, metaData['data']);
      const tempdata = sessionStorage.getItem('com.pipeline') || '';
      if (tempdata && tempdata !== 'null') {
        if (this.base64Service.decode(tempdata)) {
          let dupData = JSON.parse(this.base64Service.decode(tempdata));
          dupData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
          if (dupData) {
            pipelineComponentData['data']['changeFlag'] = this.checkDataChanges(dupData.data.data, pipelineComponentData.data);
          } else {
            pipelineComponentData['data']['changeFlag'] = true;
          }
        }
      }
      this.editorService.saveComponentMetaInfo(pipelineComponentData);
      this.unUpdatedChanges(pipelineComponentData);
      if (sessionStorage[this.selectedComponent.id + '_data'] &&
        sessionStorage[this.selectedComponent.id + '_controls'] &&
        sessionStorage[this.selectedComponent.id + '_basicInfo']) {
        sessionStorage.removeItem(this.selectedComponent.id + '_basicInfo');
        sessionStorage.removeItem(this.selectedComponent.id + '_data');
        sessionStorage.removeItem(this.selectedComponent.id + '_controls');
      }
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.component_properties_saved`), '', {
        type: 'success'
      });
    } else {
      if (metaData['data'] === 'selected column error!!!') {
        //message come from helper service		
      } else
        if (data.component.componentId === 'comp_16189203547484122' || data.component.componentId === 'comp_15318102542939136'
          || data.component.componentId === 'comp_16576228771485847' || data.component.componentId === 'comp_17091158138578061'
          || data.component.componentId === 'comp_17276943594572924' || data.component.componentId === 'comp_15317537306300903'
        ) {
          switch (data.component.componentId) {
            case 'comp_16189203547484122': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Collection_Name_or_Query`), 'Save Failed!!!', {
              type: 'error'
            });
              break;
            case 'comp_15318102542939136': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!!', {
              type: 'error'
            });
              break;
            case 'comp_16576228771485847': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!!', {
              type: 'error'
            });
              break;
            case 'comp_17091158138578061': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!', {
              type: 'error'
            });
              break;
            case 'comp_17276943594572924': this.snackBarService.open('Specify Table Name or Query', 'Save Failed!!!', {
              type: 'error'
            });
              break;
              case 'comp_15317537306300903': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Collection_Name_or_Query`), 'Save Failed!!!', {
              type: 'error'
            });
              break;
          }
          this.editorService.restrictPanelClose();
        } else if (data.component.componentId === 'comp_15317537306302889') {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.save_Failed`), 'Specify Table Name for Query', {
            type: 'error'
          });
        } else if (data.component.componentId === 'comp_15318105046662284') {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.save_Failed`), 'Use different Data Sources', {
            type: 'error'
          });
        } else {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.component_properties_saving_failed`), '', {
            type: 'error'
          });
        }
    }
  }

  unUpdatedChanges(data) {
    if (data.data.componentInstanceId) {
      const component = this.pipelineInfo.components.find(c => c.componentInstanceId === data.data.componentInstanceId);
      const compDiff = this.findDifferences(data.data, component);
      this.compSaveDiff.push(compDiff);
    } else {
      this.compSaveDiff.push(data.data);
    }
  }

  findDifferences(data1, data2) {
    const diffs = {};
    Object.keys(data1).forEach(key => {
      if (data2[key] && typeof data1[key] === 'string' && data1[key] != data2[key]) {
        diffs[key] = { value1: data1[key], value2: data2[key] }
      }
    });
    if (_.isEqual(data1.componentMetaData, data2.componentMetaData)) {
      diffs['componentMetaData'] = { value1: data1.componentMetaData, value2: data2.componentMetaData }
    }
    return diffs;
  }

  private clearWorkflow() {
    sessionStorage.removeItem('com.pipeline');
    sessionStorage.removeItem('currentPipeline');
    sessionStorage.removeItem('ui.flowchart');
    sessionStorage.removeItem('ui.event');
    sessionStorage.removeItem('currentJob');
    sessionStorage.removeItem('com.job');
    sessionStorage.removeItem('currentComponent');
    sessionStorage.removeItem('currentTask');
    this.pipelineInfo = undefined;
    this.selectedComponent = undefined;
    this.hideProperty = true;
    this.editorService.clearPipelineComponents();
  }

  private resetWorkflowEditor(action?: string) {
    /** Reset pipeline data and settings */
    this.clearWorkflow();
    this.ngFlowchartService.send({ action: 'ng-clear-editor' });
    this.initializeChartData();
    if (action && action === 'delete-pipeline') {
      setTimeout(() => {
        this.router.navigateByUrl('pipelines');
      }, 500);
    }
  }

  openDrawer(data) {
    const dialogRef = this.dialog.open(DrawerWrapper, {
      data,
      height: 'calc(100vh - 40px)',
      width: '90vw',
      maxWidth: 'none',
      position: { right: '0', top: '0' },
      panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
    })

    dialogRef.afterClosed().subscribe(result => {
      this.monitorDataService.setSelectedInstance(null);
      if (result) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.please_reload_the_Page_inorder_to_see_latest_configuration_changes`), '', { type: 'success' });
      }
    })
  }

  gotoMonitoring() {
    // this.router.navigateByUrl(`${"/monitoring"}?id=${this.pipelineInfo.pipelineId}`);
    this.openDrawer(
      {
        title: 'Pipeline Monitoring',
        component: 'monitoring',
        componentData: {
          pipelineId: this.pipelineInfo.pipelineId
        }
      }
    )
  }

  gotoTestingPage() {
    this.router.navigateByUrl(`${"/testing"}?id=${this.pipelineInfo.pipelineId}`);
  }

  gotoFailurePage() {
    // this.router.navigateByUrl(`${"/failure"}?id=${this.pipelineInfo.pipelineId}`);
    this.openDrawer(
      {
        title: 'Pipeline Failure Analysis',
        component: 'failure',
        componentData: {
          pipelineId: this.pipelineInfo.pipelineId
        }
      }
    )
  }

  private confirmationDialog(data): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.success) {
        switch (result.action) {
          case 'delete-pipeline':
            this.activatePipelineIcon = false;
            this.exitFullScreen();
            this.invokePipelineDeletion();
            break;
          case 'update-version':
            this.updateCompoentnVersions();
            break;
          case 'activate/deactivate-pipeline':
            this.activateLoader = true
            if (this.pipelineInfo.isRunning) {
              this.activateDeactivatePipeline();
            } else {
              this.pipelineService.getPipelineByActiveLogs(this.pipelineInfo.pipelineId).subscribe(
                res => {
                  let logsReturnFlag = false;
                  if (res && res.hasOwnProperty('success') && res['success']) {
                    JSON.parse(res.data).forEach(log => {
                      if (JSON.parse(log.status).phase.toLowerCase() === 'terminating') {
                        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                          `pipelineAllData.snackBar.please_Try_Again_Later`), 'Pod(s) in terminating state', { type: 'error' });
                        logsReturnFlag = true;
                        return false;
                      }
                    });
                  }
                  if (logsReturnFlag) {
                    return false;
                  } else {
                    this.activateDeactivatePipeline();
                  }
                  this.activateLoader = false
                }, error => {
                  this.activateLoader = false
                  this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                    `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
                    type: 'error'
                  });
                })
            }
            break;
          case 'save-metainfo':
            this.propertyComponentComponent?.saveComponentData();
            this.hideProperty = true;
            this.changeSplitArea('Bottom');
            // if (this.selectedComponent) {
            //   $('#dp_flowchart').flowchart('selectOperator', this.componentSelected);
            // }
            if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
              setTimeout(() => {
                const isNavigate = result.actionType === 'updateNavigate' ? true : false;
                this.updatePipeline(isNavigate);
              }, 500);
            }
            break;
          case 'update&change-status':
            this.updateActivateLoader = true;
            this.updatePipeline()
            break;
          case 'discard-update-status':
            this.compSaveDiff = [];
            this.activateOrDeactivatePipeline();
            break;
          case 'discard-metainfo':
            if (this.componentSelected && this.selectedComponent?.id !== this.componentSelected) {
              const flowchartObject = $('#dp_flowchart').flowchart('getData');
              const inputComponents = [];
              const outputComponents = [];
              for (const [k1, v1] of Object.entries(flowchartObject.links)) {
                if (v1['toOperator'] === this.componentSelected) {
                  const operatorData = $('#dp_flowchart').flowchart('getOperatorData', v1['fromOperator']).type;
                  inputComponents.push({
                    key: v1['fromOperator'],
                    value: operatorData.name || operatorData.displayName
                  });
                }
                if (v1['fromOperator'] === this.componentSelected) {
                  const operatorData = $('#dp_flowchart').flowchart('getOperatorData', v1['toOperator']).type;
                  outputComponents.push({
                    key: v1['toOperator'],
                    value: operatorData.name || operatorData.displayName
                  });
                }
              }
              this.selectedComponent = {
                id: this.componentSelected,
                title: $('#dp_flowchart').flowchart('getOperatorTitle', this.componentSelected),
                data: $('#dp_flowchart').flowchart('getOperatorData', this.componentSelected),
                misc: {
                  inputComponents: inputComponents,
                  outputComponents: outputComponents
                }
              };
              // $('#dp_flowchart').flowchart('selectOperator', this.componentSelected);
            } else {
              this.hideProperty = true;
              this.changeSplitArea('Bottom');
            }
            if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
              setTimeout(() => {
                const isNavigate = result.actionType === 'updateNavigate' ? true : false;
                this.updatePipeline(isNavigate);
              }, 500);
            }
            break;
          default: { }
        }

        if (result.action !== 'delete-orphan-pods' && result.action !== '-' && result.action !== '*'
          && result.action !== 'activate/deactivate-pipeline' && result.action !== 'update-version' && result.action !== 'save-metainfo' && result.action !== 'discard-metainfo'
          && result.action !== 'update&change-status' && result.action !== 'discard-update-status') {
          this.location.go('/editor');
          this.resetWorkflowEditor(result.action);
        }
        if (result.action === 'clear-editor') {
          this.location.go('/editor');
        }
      }
    });
  }
  checkDataChanges(data1, data2) {
    if (JSON.stringify(data1.componentMetaData) !== JSON.stringify(data2.componentMetaData)) {
      return true;
    }
    if (data1.batchWindow !== data2.batchWindow ||
      data1.cronExpression !== data2.cronExpression ||
      data1.isScheduled !== data2.isScheduled ||
      data1.preConditionCheck !== data2.preConditionCheck ||
      data1.invocationMethodType !== data2.invocationMethodType) {
      return true;
    }
    return false;
  }

  updateEventOrComponent(event) {
    typeof event === 'object' ? this.onSaveEventProperty(event) : this.updateComponentName(event);
  }

  updateComponentName(updatedName) {
    const workFlowJson = this.editorService.getWorkflowJson();
    const com_pipeline = (workFlowJson['com.pipeline'] == null || workFlowJson['com.pipeline'] === 'null') ? null :
      JSON.parse(this.base64Service.decode(workFlowJson['com.pipeline']));

    if (com_pipeline) {
      const index = com_pipeline.findIndex(x => x.id === this.selectedComponent.id);
      if (index !== -1) {
        com_pipeline[index].data.data.displayName = updatedName;
        com_pipeline[index].data.uiJson.data.properties.title = updatedName;
        com_pipeline[index].data.uiJson.data.title = updatedName;
        com_pipeline[index].data.uiJson.title = updatedName;
        com_pipeline[index].data.uiJson.data.type.name = updatedName;
        sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(com_pipeline)));
        this.editorService.updateComponentName(this.selectedComponent.id, updatedName);
      }
    }

    const ui_flowchart = JSON.parse(workFlowJson['ui.flowchart']);
    const currentPipeline = JSON.parse(workFlowJson['currentPipeline']);
    ui_flowchart.operators[this.selectedComponent.id].properties.title = updatedName;
    ui_flowchart.operators[this.selectedComponent.id].type.name = updatedName;
    const compInd = currentPipeline.components.findIndex(x => x.UiId === this.selectedComponent.id);
    if (compInd !== -1) {
      currentPipeline.components[compInd].displayName = updatedName;
    }
    sessionStorage.setItem('currentPipeline', JSON.stringify(currentPipeline));
    sessionStorage.setItem('ui.flowchart', JSON.stringify(ui_flowchart));
    this.selectedComponent.title = updatedName;
    this.selectedComponent.data.title = updatedName;
    this.selectedComponent.data.properties.title = updatedName;
    this.selectedComponent.data.type.name = updatedName;
    this.ngFlowchartComponent.renameSelectedComponent(updatedName);
  }

  updatePipelineName(type) {
    const dialogRef = this.dialog.open(CreatePipelineComponent, {
      width: '700px',
      data: {
        mode: type,
        pipeline: this.pipelineInfo
      },
      disableClose: true,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '33rem',
      height: 'calc(100vh - 40px)'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.pipelineName = result.pipelineName;
        const body: IPipeline = {
          pipelineId: this.pipelineInfo.pipelineId,
          pipelineDefinition: {
            name: result.pipelineName,
            desc: result.pipelineDescription,
          },
          enableLogs: result.enableLogs,
          logDestinationType: result.logDestinationType,
          logType: result.logType,
          resourceLimit: result.pipelineResourceLimit,
          components: this.pipelineInfo.components || [],
          createdFrom: 1,
          spaceKey: sessionStorage.getItem('bvz_spacekey'),
          isBatchPipeline:result.isBatchPipeline || false,
          scheduleAsBatch : result.isBatchPipeline ? {} : null
        };
        if(result.isBatchPipeline){
          body['scheduleAsBatch'] = {
            scheduleTime: result.triggerCron,
            timezoneString: result.timeZoneString,
            timeZone: result.timeZone,
          }
        }
        this.pipelineService.updatePipeline(body).subscribe(result => {
          if (result.success) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.pipeline_update_successfully`), '', { type: 'success' });
            this.getPipelineById(this.pipelineInfo.pipelineId);
          } else {
            this.snackBarService.open(result.message, 'Please try again!', { type: 'error' });
          }
        })
      }
    });
  }

  copyDataToService(ids) {
    this.editorService.duplicateData(ids);
    this.savePipelineFlag = false;
    const components = this.editorService.getAllComponentMetadata();
    if (components) {
      for (let i = 0; i < components.length; i++) {
        const comp = components[i];
        if (this.pipelineInfo.isRunning) {
          if (comp.invocationMethodType === 'batch') {
            const compIdx = this.pipelineInfo.components.findIndex(c => c.UiId === comp.UiId)
            comp.action = compIdx > -1 ? this.pipelineInfo.components[compIdx].action : 'stop'
          } else {
            comp.action = 'start'
          }
        }
      };
    }
    const body: IPipeline = {
      pipelineId: this.pipelineInfo.pipelineId,
      pipelineDefinition: {
        name: this.pipelineInfo.pipelineDefinition.name,
        desc: this.pipelineInfo.pipelineDefinition.desc,
      },
      enableLogs: this.pipelineInfo.enableLogs,
      logDestinationType: this.pipelineInfo.logDestinationType,
      logType: this.pipelineInfo.logType,
      resourceLimit: this.pipelineInfo.resourceLimit || 'medium',
      components: components || [],
      createdFrom: 1,
      spaceKey: sessionStorage.getItem('bvz_spacekey'),
      isBatchPipeline:this.pipelineInfo.isBatchPipeline || false,
      scheduleAsBatch : this.pipelineInfo.isBatchPipeline ? {} : null
    };
    if(this.pipelineInfo.isBatchPipeline){
      body['scheduleAsBatch'] = {
        scheduleTime: this.pipelineInfo?.scheduleAsBatch['scheduleTime'],
        timezoneString: this.pipelineInfo?.scheduleAsBatch['timezoneString'],
        timeZone: this.pipelineInfo?.scheduleAsBatch['timeZone'],
      }
    }
    this.activatePipelineIcon = true;
    if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
      this.editorService.saveComponentsToStorage()
      if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
        this.copyUpdatePipeline(body, ids);
      }
    } else {
      this.copyUpdatePipeline(body, ids);
    }
  }

  copyUpdatePipeline(body, ids) {
    if (body) {
      this.updateLoader = true;
      this.pipelineService.updatePipeline(body).subscribe(result => {
        if (result.success) {
          this.componentConfigurationService.getComponentConfig(ids.parentId).subscribe(configResult => {
            if (configResult && configResult.success) {
              let componentConfig = configResult.data;
              componentConfig.uiId = ids.childId;
              componentConfig.pipelineId = this.pipelineInfo.pipelineId;
              componentConfig.componentInstId = result.data.components.find(cp => cp.UiId === ids.childId).componentInstanceId;
              this.componentConfigurationService.updateComponentConfig(componentConfig).subscribe(updateConfigResult => {
                if (updateConfigResult && updateConfigResult.data) {
                  setTimeout(() => {
                    this.snackBarService.open(updateConfigResult.message, '', { type: 'success' });
                    if (sessionStorage.getItem('com.pipeline') && sessionStorage.getItem('com.pipeline') !== 'null' && sessionStorage.getItem('com.pipeline') !== '{}') {
                      this.processPipelineSaveResult(result);
                      this.componentConfigurationService.setDPComponentConfig(this.pipelineInfo.pipelineId);
                      this.updateLoader = false;
                    }
                  }, 2000);
                }
              }, err => {
                this.updateLoader = false;
              });
            } else {
              this.updateLoader = false;
            }
          }, error => {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.save_Update_Pipeline_for_Configuration`), '', { type: 'error' });
            this.updateLoader = false;
          });
        } else {
          this.updateLoader = false
          this.snackBarService.open(result.message, '', { type: 'error' });
        }
      })
    }
  }

  saveCopiedCompDataToLocalStorage(id) {
    this.editorService.saveDataToLocalStorage(id);
  }

  checkConnection(event) {
    if (this.checkConnectionService) {
      this.workflowService.getEventStatus(event.fromOperator.eventName)
        .subscribe(result => {
          if (this.flowChartLoad) {
            this.sharedEventRecord[event.fromOperator.eventName] = (this.sharedEventRecord &&
              this.sharedEventRecord[event.fromOperator.eventName]) ? this.sharedEventRecord[event.fromOperator.eventName] + 1 : 1;
          }
          else {
            this.sharedEventRecord[event.fromOperator.eventName] = (this.sharedEventRecord
              && this.sharedEventRecord[event.fromOperator.eventName]) ? this.sharedEventRecord[event.fromOperator.eventName] + 1 : 1;
          }
        })
    }
  }

  exitFullScreen() {
    if (document.fullscreen && document['exitFullscreen']) {
      document['exitFullscreen']();
    } else if (document['mozCancelFullScreen']) { /* Firefox */
      document['mozCancelFullScreen']();
    } else if (document['webkitExitFullscreen']) { /* Chrome, Safari and Opera */
      document['webkitExitFullscreen']();
    } else if (document['msExitFullscreen']) { /* IE/Edge */
      document['msExitFullscreen']();
    }
    this.fullScreenFlag = false;
  }

  viewFullScreen() {
    const elem = document.body;
    if (elem['requestFullscreen']) {
      elem['requestFullscreen']();
    } else if (elem['mozRequestFullScreen']) { /* Firefox */
      elem['mozRequestFullScreen']();
    } else if (elem['webkitRequestFullscreen']) { /* Chrome, Safari and Opera */
      elem['webkitRequestFullscreen']();
    } else if (elem['msRequestFullscreen']) { /* IE/Edge */
      elem['msRequestFullscreen']();
    }
    this.fullScreenFlag = true;
  }

  formatFlowchart() {
    this.ngFlowchartComponent.formatFlowChart();
    const container = document.getElementById('dp-editor-container');
    if (container) {
      container.scrollTop = 0;
      // container.scrollRight = 0;
    }
  }

  checkForLinkUpdate(component) {
    if (component && component?.dropedComp && component?.dropedComp?.type?.type === 'Event' && this.eventPanelComponent) {
      this.eventPanelComponent?.setComponentMeta(component?.dropedComp?.type);
    }
    this.previousDeletedComponentId = component.operatorid ? component.operatorid : '';
    this.savePipelineFlag = false;
    this.changeSplitArea('Bottom');
  }

  pipelineHistorys(event) {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.component_Alert_History`),
      component: event.component,
      users: this.users,
      pipelineId: this.pipelineInfo.pipelineId,
    };
    this.dialog.open(AlertHistoryComponent, {
      data: dialogConfiguration,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '33rem',
      height: 'calc(100vh - 40px)'
    });
  }

  logPanel(event) {
    this.logPanelvalue = event
    this.toggleComponentPanel()
  }

  addEventForComponent(event) {
    if (event && event.data.isFailover) {
      this.changeSplitArea('Bottom');
      const comPipeline = this.editorService.getPipelineComponents();
      const comp = comPipeline.find(c => c.id === event.componentId);
      if (comp && comp.data) {
        comp.data.data.onFailure = event.data.eventName;
        this.editorService.objectBrowserData(comp);
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failover_event_added_for`) + ` ${comp.data.data.displayName}`, '', { type: 'success' });
      }
    }
    if (event && this.eventPanelComponent) {
      this.eventPanelComponent.getEventList();
    }
  }

  pipelineComponentHistory() {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.pipeline_Failure_Alert_History`),
      users: this.users,
      pipelineId: this.pipelineInfo.pipelineId,
    };
    this.dialog.open(AlertHistoryComponent, {
      data: dialogConfiguration,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '750px',
      height: 'calc(100vh - 40px)'
    });
  }

  showPipelineOverview() {
    this.overviewLoader = true;
    const $flowchart = $('#dp_flowchart');
    const flowchart = $flowchart.flowchart('getData');
    const element: HTMLElement = document.querySelector('#dp_flowchart')

    const tops = []
    const lefts = []
    for (const key in flowchart.operators) {
      if (flowchart.operators.hasOwnProperty(key)) {
        const operator = flowchart.operators[key];
        tops.push(operator.top);
        lefts.push(operator.left);
      }
    }

    const endTop = tops.length ? Math.max(...tops) : 0;
    const startTop = tops.length ? Math.min(...tops) : 0;
    const endLeft = lefts.length ? Math.max(...lefts) : 0;
    const startLeft = lefts.length ? Math.min(...lefts) : 0;
    let imgWidth = 0
    let imgHeight = 0

    html2canvas(element, { width: endLeft + 100, height: endTop + 100 }).then(canvas => {

      const resizedCanvas = document.createElement('canvas');
      const ctx = resizedCanvas.getContext('2d');
      resizedCanvas.width = endLeft + 100;
      resizedCanvas.height = endTop + 100;
      ctx.drawImage(canvas, 0, 0, endLeft + 100, endTop + 100)

      ctx.getImageData(0, 0, resizedCanvas.width, resizedCanvas.height);
      const image = new Image();
      image.src = resizedCanvas.toDataURL();
      image.onload = function () {
        imgWidth = image.naturalWidth
        imgHeight = image.naturalHeight
      };

      const captureImg = resizedCanvas.toDataURL();
      setTimeout(() => {
        this.dialog.open(PipelineOverviewComponent, {
          data: {
            pipelineId: this.pipelineInfo.pipelineId,
            image: captureImg,
            imageProp: { leftMargin: `- ${((startLeft + 100) / imgWidth) * 100}px`, topMargin: ` - ${(startTop / imgHeight) * 100} px` }
          },
          height: 'calc(100vh - 40px)',
          width: "85vw",
          position: { right: '0%', top: '0' },
          panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
        })
        this.overviewLoader = false;
      }, 200);
    });
  }

  mouseEnter() {
    if (this.timedOutCloser) {
      clearTimeout(this.timedOutCloser);
    }
    this.menuTrigger.openMenu();
  }

  mouseLeave() {
    this.timedOutCloser = setTimeout(() => {
      this.menuTrigger.closeMenu();
    }, 50);
  }

  mouseEnterMenu() {
    if (this.timedOutCloser) {
      clearTimeout(this.timedOutCloser);
    }
  }

  getPipelineVersion(pipelineId) {
    this.newVersions = [];
    this.pipelineService.getPipelineVersion(pipelineId).subscribe(result => {
      if (result.success && result.data) {
        const isVersions = result.data.filter(v => v.isNewerVersionAvailable);
        this.newVersions = isVersions;
      }
    })
  }

  updateAllTags() {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
      content: this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.dialogConfig.do_you_want_to_update_components_version`
      ),
      action: 'update-version',
      reset: 'discard-metainfo',
      showClose: false
    };
    this.confirmationDialog(dialogConfiguration);
  }

  updateCompoentnVersions() {
    if (this.newVersions.length) {
      this.pipelineService.updateAllTags(this.pipelineInfo.pipelineId).subscribe(result => {
        if (result.success) {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.component_Version_Updated_Successfully`), '', { type: 'success' });
          this.getPipelineVersion(this.pipelineInfo.pipelineId)
          this.loadWorkflowByPipelineId(this.pipelineInfo.pipelineId);
        } else {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.unable_to_update_version`), 'Try Again!', { type: 'error' });
        }
      }, err => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.unable_to_update_version`), 'Try Again!', { type: 'error' });
      })
    } else {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.all_components_are_up_to_date_no_updates_available`), '', { type: 'success' });
    }
  }

  openConfiguration() {
    this.openDrawer({
      title: this.TranslatePipeService.BDBtranslateService('pipelineAllData.EditorComponent.pipeline_Component_Configuration'),
      component: 'configuration',
      componentData: {
        pipelineId: this.pipelineInfo.pipelineId
      }
    })
  }

  pushPullPipeline() {
    const dialogConfiguration = {
      type: 'Pipeline',
      data: this.pipelineInfo
    };
    const dialogRef = this.dialog.open(VcsPushPullComponent, {
      data: dialogConfiguration,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '33rem',
      width: '45%',
      height: 'calc(100vh - 40px)'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result.pull && result.pull.success) {
        this.checkAndloadPipeline();
      }
    })
  }

  toggleOptions() {
    this.buttonsToggle = this.buttonsToggle === 'closed' ? 'open' : 'closed';
    setTimeout(() => {
      this.optionTogglerActive = !this.optionTogglerActive;
    }, 150);
  }
}
// import { Component, OnInit, OnDestroy, ViewChild, HostListener, Inject, ViewEncapsulation, ElementRef } from '@angular/core';
// import { IComponent, IPipelineComponent } from './model/component.model';
// import { ActivatedRoute, Router } from '@angular/router';
// import { Location } from '@angular/common';
// import { NgFlowchartComponent } from '../../ng-flowchart/ng-flowchart.component';
// import { PropertyComponentComponent } from './property-component/property-component.component';
// import { IChartModel } from '../../ng-flowchart/model/flow-data';
// import { IEventProperty } from './model/event.model';
// import { NotifyService } from './service/notify.service';
// import { EditorService } from './editor.service';
// import { CreatePipelineComponent } from './modal-dialog/create-pipeline/create-pipeline.component';
// import { SnackBarService } from '../../../core/helper/snack-bar.service';
// import { IPipeline } from '../../model/pipeline';
// import { IFormData } from './model/property.model';
// import { MetaGeneratorService } from './meta-generator/meta-generator.service';
// import { PipelineService } from '../../service/pipeline.service';
// import { NgFlowchartService } from '../../ng-flowchart/ng-flowchart.service';
// import { ConfirmDialogComponent } from './modal-dialog/confirm-dialog/confirm-dialog.component';
// import { Base64Service } from '../../../shared/service/base64.service';
// import { forkJoin, Subject, debounceTime } from 'rxjs';
// import { Store } from '@ngrx/store';
// import { EventState } from '../model/event-state';
// import { WorkflowService } from '../../service/workflow.service';
// import { HelperService } from '../../../core/helper/helper.service';
// import { UntypedFormControl } from '@angular/forms';
// import * as _ from "lodash";
// import { MatSnackBar } from '@angular/material/snack-bar';
// import { MatDialog } from '@angular/material/dialog';
// import { ComponentConfigurationService } from '../../service/component-configuration.service';
// import { PipelineOverviewComponent } from './pipeline-overview/pipeline-overview.component';
// import { AlertHistoryComponent } from './modal-dialog/alert-history/alert-history.component';
// import { DrawerWrapper } from '../../../shared/dialogs/drawer-wrapper/drawer-wrapper.component';
// import { LtoRDrawerAnimation, RtoLDrawerAnimation, drawerAnimation } from '../../../shared/animations/panel-slide';
// import { EventPanelComponent } from './event-panel/event-panel.component';
// import { LogPanelComponent } from './log-panel/log-panel.component';
// import { AdvanceLogPanelComponent } from './advance-log-panel/advance-log-panel.component';
// import { VcsPushPullComponent } from '../../../shared/components/vcs-push-pull/vcs-push-pull.component';
// let WebSocketinit: any = null;
// declare let $;
// import html2canvas from 'html2canvas';
// import { MatMenuTrigger } from '@angular/material/menu';
// import { RecentVisitedService } from '../../service/recent-visited.service';
// import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

// @Component({
//   selector: 'app-editor',
//   templateUrl: './editor.component.html',
//   styleUrls: ['./editor.component.css', './log-panel/log-panel.component.css'],
//   encapsulation: ViewEncapsulation.None,
//   animations: [
//     LtoRDrawerAnimation, RtoLDrawerAnimation, drawerAnimation
//   ],
// })

// export class EditorComponent implements OnInit, OnDestroy {
//   @ViewChild(NgFlowchartComponent, { static: false }) ngFlowchartComponent: NgFlowchartComponent;
//   @ViewChild(PropertyComponentComponent, { static: false }) propertyComponentComponent: PropertyComponentComponent;
//   @ViewChild(EventPanelComponent, { static: false }) eventPanelComponent: EventPanelComponent;
//   @ViewChild(LogPanelComponent, { static: false }) logPanelComponent: LogPanelComponent;
//   @ViewChild(AdvanceLogPanelComponent, { static: false }) advanceLogPanelComponent: AdvanceLogPanelComponent;
//   compPanel: 'open' | 'closed' = 'open';
//   compPanelStyle = {
//     height: 'calc(100% - 4rem)', width: '18rem', "margin-left": '5px'
//   };
//   rightPanel: 'open' | 'closed' = 'closed';
//   rightPanelStyle = {
//     height: 'calc(100% - 4rem)', width: '25.8rem', right: '0px', display: 'none'
//   };

//   buttonsToggle: 'open' | 'closed' = 'closed';
//   overviewLoader: boolean = false;
//   showOpenCompPanel: boolean = false;
//   sharedEventRecord: any = {};
//   flowChartLoad: boolean = true;
//   previousDeletedComponentId: string;
//   editorHeight: string;
//   flowchartData: IChartModel;
//   openEventPanel: boolean = false;
//   activateLoader: boolean = false;
//   finderPanel: boolean = false;
//   openLogsPanel: boolean = false;
//   updateSharedEventRecord: boolean = false;
//   savePipelineFlag: boolean = false;
//   updateLoader: boolean = false;
//   selectedEvent: IEventProperty;
//   hideProperty: boolean = true;
//   componentSelected: string;
//   opSelected: boolean;
//   systemComponents = [];
//   customComponents = [];
//   users = [];
//   originalSystemComponents: string;
//   originalCustomComponents: string;
//   logsLoading: boolean = false;
//   autoConnectComponent: boolean = true;
//   pipelineInfo: IPipeline;
//   compSaveDiff: any[] = [];
//   sidePanelWidth: string;
//   activatePipelineIcon: boolean = false;
//   updateActivateLoader: boolean = false;
//   fullScreenFlag: boolean = false;
//   isPipelineRunning: boolean = false;
//   isEditName: boolean = false;
//   pipelineName: string = '';
//   selectedComponent: any;
//   componentOperator: boolean = false;
//   showArea2: boolean = false;
//   loaderSpinner: boolean = false;
//   overlayLoaderHideContent: boolean = true;
//   newVersions = [];
//   pipelineIntervalTimer: any;
//   logTabIndex = 0;
//   ruleInfo = {
//     isEnabled: true,
//     rules: {
//       rule: {
//         'Component:Component': false,
//         'Component:Event': true,
//         'Event:Component': true,
//         'Event:Event': false,
//       }
//     }
//   };
//   split = {
//     flowchartPanelSize: 100,
//     propertyPanelSize: 0,
//     useTransition: true
//   };
//   possibleZooms = [0.5, 0.75, 1, 2, 3];
//   currentZoom = 2;
//   screenSize = 'Bottom';
//   propPanelStyle: { [key: string]: string } = {};
//   boxWidth18 = 18;
//   boxWidth23 = 25.8;
//   isUnsavedData = true;
//   checkConnectionService = true;
//   searchComponent = new UntypedFormControl();
//   searchOptions: string[] = [];
//   allOptions: string[] = [];
//   public keyUp = new Subject<string>();
//   searchInput: string = '';
//   socketCall: boolean = false;
//   optionTogglerActive: boolean = false;
//   searchAdvanceLogs: string = '';
//   urlNavigate: string = '';
//   expandAllAdvanceLogs: boolean = false;
//   timedOutCloser: any;
//   isPromptShown: boolean = false;
//   navigatorLan: string = ''

//   @ViewChild(MatMenuTrigger) menuTrigger: MatMenuTrigger;

//   @HostListener('window:beforeunload', ['$event'])
//   doBeforeUnload($event) {
//     if (this.isUnsavedData) {
//       $event.returnValue = 'Please save your pipeline before!';
//       this.isUnsavedData = false;
//     }
//   }

//   @HostListener('window:focus', ['$event'])
//   onFocus(event: any): void {
//     this.checkPipelineCurrentInfo();
//   }

//   @HostListener("window:scroll", ['$event'])
//   scrollHandler(event) {
//     //we'll do some stuff here when the window is scrolled
//     //return if browser is mozilla firefox as it is triggering scroll event on right click also...
//     if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
//       // Do Firefox-related activities
//     } else {
//       const menu = document.querySelector('.menu');
//       if (menu) {
//         menu['style'].display = 'none';
//       }
//       const editorMenu = document.querySelector('.editorMenu');
//       if (editorMenu) {
//         editorMenu['style'].display = 'none';
//       }
//     }
//   }

//   constructor(
//     private store: Store<EventState>,
//     private snackBarService: SnackBarService,
//     private snackBar: MatSnackBar,
//     public dialog: MatDialog,
//     private router: Router,
//     private route: ActivatedRoute,
//     private notifyService: NotifyService,
//     private editorService: EditorService,
//     public componentConfigurationService: ComponentConfigurationService,
//     private metaGeneratorService: MetaGeneratorService,
//     private pipelineService: PipelineService,
//     private ngFlowchartService: NgFlowchartService,
//     private workflowService: WorkflowService,
//     private location: Location,
//     private helperService: HelperService,
//     private base64Service: Base64Service,
//     private recentVisitedService: RecentVisitedService,
//     private TranslatePipeService: TranslatePipeService
//   ) {
//     let height = window.screen.height;
//     height -= 231;
//     this.editorHeight = height + 'px';
//     this.sidePanelWidth = 280 + 'px';
//     const subscription = this.keyUp
//       .pipe(debounceTime(10))
//       .subscribe(ev => {
//         if (ev['target']['value'] === '') {
//           this.systemComponents = JSON.parse(this.originalSystemComponents);
//           this.customComponents = JSON.parse(this.originalCustomComponents);
//         }
//         this.searchOptions = this.allOptions;
//         this.searchInput = ev['target']['value'];
//         this.searchOptions = this.searchOptions.reduce((p, d) => {
//           if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
//             p.push(d);
//           }
//           return p;
//         }, []);
//       });
//   }

//   private groupComponents(data: Array<IComponent> = []) {
//     if (data.length > 0) {
//       const groupedByType = this.helperService.getGroupedData(data, 'componentType');
//       const systemComponents = this.helperService.getGroupedData(groupedByType['system'], 'componentGroup');
//       const customComponents = this.helperService.getGroupedData(groupedByType['custom'] || [], 'componentGroup');
//       this.editorService.setComponentData({
//         'system': systemComponents,
//         'custom': customComponents
//       });
//       this.systemComponents = [];
//       const order = ['Readers', 'Writers', 'Consumers', 'Producers', 'Transformations', 'Machine Learning', 'Scripting', 'Alerts', 'Scheduler'];
//       for (const [key, value] of Object.entries(systemComponents)) {
//         this.systemComponents.push({
//           'title': key,
//           'data': value,
//           'state': 'inactive'
//         });
//         let allcomponents: any = value;
//         allcomponents.forEach(v => this.searchOptions.push(v.name));
//       }
//       this.systemComponents = this.systemComponents.sort((item1, item2) => {
//         const index1 = order.indexOf(item1.title);
//         const index2 = order.indexOf(item2.title);
//         return index1 - index2;
//       });
//       this.customComponents = [];
//       for (const [key, value] of Object.entries(customComponents)) {
//         this.customComponents.push({
//           'title': key,
//           'data': value,
//           'state': 'inactive'
//         });
//         let allcomponents: any = value;
//         allcomponents.forEach(v => this.searchOptions.push(v.name));
//       }
//       this.allOptions = this.searchOptions;
//       this.originalCustomComponents = JSON.stringify(this.customComponents);
//       this.originalSystemComponents = JSON.stringify(this.systemComponents);
//     }
//   }

//   findComponent(event) {
//     const compName = event?.option?.value;
//     this.systemComponents = JSON.parse(this.originalSystemComponents);
//     this.customComponents = JSON.parse(this.originalCustomComponents);
//     this.systemComponents = this.systemComponents.reduce((list, sc) => {
//       sc.data = sc.data.reduce((inList, cp) => {
//         if (cp.name === compName) {
//           inList.push(cp);
//         }
//         return inList;
//       }, []);
//       if (sc.data.length > 0) {
//         sc.state = 'active';
//         list.push(sc);
//       }
//       return list;
//     }, []);
//     this.customComponents = this.customComponents.reduce((list, sc) => {
//       sc.data = sc.data.reduce((inList, cp) => {
//         if (cp.name === compName) {
//           inList.push(cp);
//         }
//         return inList;
//       }, []);
//       if (sc.data.length > 0) {
//         sc.state = 'active';
//         list.push(sc);
//       }
//       return list;
//     }, []);
//   }

//   private getAllComponents() {
//     this.editorService.getAllComponents().subscribe(
//       result => {
//         if (result && result.hasOwnProperty('success') && result.success) {
//           this.groupComponents(result.data);
//         }
//       },
//       error => {
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
//           type: 'error'
//         });
//       }
//     );
//   }

//   private checkPipelineCurrentInfo() {
//     let currentPipeline = sessionStorage.getItem('currentPipeline');
//     if (currentPipeline && currentPipeline != null) {
//       currentPipeline = JSON.parse(currentPipeline);
//       if (this.ngFlowchartComponent) {
//         this.ngFlowchartComponent.setPipelineId(currentPipeline['pipelineId']);
//       }
//       this.getPipelineById(currentPipeline['pipelineId']);
//     }
//   }

//   toggleExpandAllAdvanceLogs(value) {
//     this.expandAllAdvanceLogs = value;
//   }

//   refreshLogs(showMsg = false) {
//     this.searchAdvanceLogs = '';
//     if (this.pipelineInfo && this.pipelineInfo.pipelineId) {
//       this.logPanelComponent?.getLogsByPipelineId(this.pipelineInfo.pipelineId);
//       this.advanceLogPanelComponent?.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId)
//     }
//   }

//   filteredAdvanceLogs(log, value) {
//     return JSON.stringify(log).toLowerCase().includes(value)
//   }



//   private getPipelineById(id: string, isOpened: boolean = false) {
//     if (id) {
//       this.pipelineService.getPipelineById(id).subscribe(
//         res => {
//           if (res && res.hasOwnProperty('success') && res['success']) {
//             this.pipelineInfo = res.data;
//             if (isOpened) {
//               const recentData = { id: this.pipelineInfo.pipelineId, name: this.pipelineInfo.pipelineDefinition.name }
//               this.recentVisitedService.setRecentVisited(recentData).subscribe(result => { })
//             }
//             if (this.pipelineInfo.components.length > 0) {
//               this.activatePipelineIcon = true;
//             } else {
//               this.activatePipelineIcon = false;
//             }
//             this.setPipelineTitle(this.pipelineInfo);
//             sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
//           } else {
//             this.snackBarService.open(res.message, '', { type: 'error' });
//             this.resetWorkflowEditor('delete-pipeline');
//           }
//         },
//         error => {
//           console.log(error);
//         }
//       );
//     }
//   }

//   applySearchAdvanceLogs(value) {
//     this.searchAdvanceLogs = value.toLowerCase();
//   }

//   private initializeChartData() {
//     this.flowchartData = {
//       operators: {},
//       operatorTypes: {},
//       links: {}
//     };
//   }

//   private setPipelineTitle(data: any) {
//     this.pipelineName = data?.pipelineDefinition?.name;
//     this.isPipelineRunning = data?.isRunning;
//   }

//   private setPipelineInfo() {
//     this.pipelineInfo = JSON.parse(sessionStorage.getItem('currentPipeline'));
//     this.setPipelineTitle(this.pipelineInfo);
//   }

//   private loadWorkflowByPipelineId(id) {
//     this.loaderSpinner = true;
//     this.socketCall = true;
//     this.workflowService.getWorkflowById(id)
//       .subscribe(response => {
//         if (response && response.success) {
//           if (response.data.workFlowJson.hasOwnProperty('ui_flowchart')) {
//             this.flowchartData = response.data.workFlowJson['ui_flowchart'] ? JSON.parse(response.data.workFlowJson['ui_flowchart']) : this.flowchartData;
//             this.editorService.setWorkflowJson(response.data.workFlowJson);
//             this.pipelineService.getPipelineById(id).subscribe(res => {
//               if (res && res.hasOwnProperty('success') && res['success']) {
//                 this.pipelineInfo = res.data;
//                 this.setPipelineInfo();
//                 if (this.pipelineInfo?.components && this.pipelineInfo?.components?.length > 0) {
//                   for (const comp of this.pipelineInfo?.components) {
//                     if (this.flowchartData.operators[comp.UiId]) {
//                       this.flowchartData.operators[comp.UiId]['type']['action'] = comp.action
//                       this.flowchartData.operators[comp.UiId]['type']['alertAction'] = comp.alertAction
//                       if (this.flowchartData.operators[comp.UiId]?.type?.eventType === 'dbsync') {
//                         this.flowchartData.operators[comp.UiId].type.action = ''
//                       }
//                     }
//                     for (const link of Object.keys(this.flowchartData.links)) {
//                       if (this.flowchartData.operators[comp.UiId] && this.flowchartData.links[link].fromOperator === this.flowchartData.operators[comp.UiId].type.UiId) {
//                         const toOperator = this.flowchartData.operators[this.flowchartData.links[link].toOperator];
//                         if (toOperator.type?.eventType === 'dbsync') {
//                           this.flowchartData.operators[this.flowchartData.links[link].toOperator].type.action = this.flowchartData.operators[comp.UiId].type.action;
//                         }
//                       }
//                     }
//                   }
//                 }
//                 this.ngFlowchartComponent.setFlowchartData(this.flowchartData, this.pipelineInfo?.pipelineId);
//                 this.WebsocketConnectORreConnect(id);
//                 if (Object.keys(this.flowchartData?.operators).length > 0) {
//                   let leftPos = this.flowchartData.operators[Object.keys(this.flowchartData.operators)[0]].left;
//                   let topPos = this.flowchartData.operators[Object.keys(this.flowchartData.operators)[0]].top;
//                   Object.keys(this.flowchartData.operators).forEach(fcd => {
//                     if (leftPos > this.flowchartData.operators[fcd].left) {
//                       leftPos = this.flowchartData.operators[fcd].left;
//                     }
//                     if (topPos > this.flowchartData.operators[fcd].top) {
//                       topPos = this.flowchartData.operators[fcd].top;
//                     }
//                   });
//                 }
//                 this.loaderSpinner = false;
//                 this.ngFlowchartComponent.autoSaveWorkflow();
//                 setTimeout(() => {
//                   this.flowChartLoad = false;
//                 }, 5000);
//               } else {
//                 this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                   `pipelineAllData.snackBar.pipeline_is_not_found`), 'Try Again!', {
//                   type: 'error'
//                 });
//                 setTimeout(() => {
//                   this.router.navigateByUrl('pipelines');
//                 }, 1500);
//               }
//             },
//               error => {
//                 this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                   `pipelineAllData.snackBar.unable_to_get_pipeline_service`), 'Try Again!', {
//                   type: 'error'
//                 });
//                 setTimeout(() => {
//                   this.router.navigateByUrl('pipelines');
//                 }, 1500);
//               }
//             );
//           } else {
//             this.loaderSpinner = false;
//           }
//         } else {
//           this.resetWorkflowEditor();
//           this.loaderSpinner = false;
//         }
//       }, error => {
//         this.loaderSpinner = false;
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
//           type: 'error'
//         });
//         this.resetWorkflowEditor();
//       });
//   }

//   private checkAndloadPipeline() {
//     this.route.queryParams
//       .subscribe(params => {
//         if (params && params.hasOwnProperty('id') && params.id.trim() !== '') {
//           this.clearWorkflow();
//           this.getPipelineVersion(params.id);
//           this.loadWorkflowByPipelineId(params.id);
//           this.getPipelineById(params.id, true);
//         } else {
//           this.router.navigateByUrl('/pipelines');
//         }
//       });
//   }

//   ngOnInit() {
//     this.navigatorLan = navigator.language
//     this.initializeChartData();
//     this.checkAndloadPipeline();
//     this.getAllComponents();
//     this.getUsersDetails()
//     let id;
//     this.route.queryParams.subscribe(params =>
//       id = params.id
//     );
//     this.componentConfigurationService.setDPComponentConfig(id);
//   }

//   ngOnDestroy() {
//     this.snackBarService.close();
//     this.dialog.closeAll();
//     this.socketCall = false;
//     this.WebsocketConnectORreConnect();
//     this.clearWorkflow();
//   }

//   getUsersDetails() {
//     this.pipelineService.getUserPrivileges().subscribe(
//       result => {
//         if (result && result.userGroups) {
//           this.users = result.userGroups.users;
//         }
//       },
//       error => {
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
//       }
//     )
//   }
//   WebsocketConnectORreConnect(id?): void {
//     if (this.socketCall) {
//       WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
//       this.websocketcall((this.pipelineInfo ? this.pipelineInfo.pipelineId : id));
//       // }
//     } else {
//       if (WebSocketinit) WebSocketinit.close();
//     }
//   }

//   websocketcall(data?: any) {
//     try {
//       if (this.socketCall) {
//         let StatusSocketCfg: any = {
//           "key": data + '_status',
//           "type": "add",
//           "token": window.localStorage.bvz_token,
//           "userinfo": window.sessionStorage.bvz_userid,
//           "data": {}
//         }
//         let updateSocketCfg: any = {
//           "key": data,
//           "type": "add",
//           "token": window.localStorage.bvz_token,
//           "userinfo": window.sessionStorage.bvz_userid,
//           "data": {}
//         }
//         let alertSocketCfg: any = {
//           "key": data + '_alerts',
//           "type": "add",
//           "token": window.localStorage.bvz_token,
//           "userinfo": window.sessionStorage.bvz_userid,
//           "data": {}
//         }
//         WebSocketinit.onopen = function (event) {
//           const handleSend = () => {
//             if (WebSocketinit.readyState === WebSocket.OPEN) {
//               WebSocketinit.send(JSON.stringify(StatusSocketCfg));
//               WebSocketinit.send(JSON.stringify(updateSocketCfg));
//               WebSocketinit.send(JSON.stringify(alertSocketCfg));
//             } else {
//               setTimeout(() => { handleSend() }, 1000)
//             }
//           };
//           handleSend();
//         };

//         WebSocketinit.onmessage = (async (event) => {
//           let datas = JSON.parse(event.data);
//           if (datas.key.includes('_status')) {
//             const $flowchart = $('#dp_flowchart');
//             let flowchartData = $flowchart.flowchart('getData');
//             for (const comp of Object.keys(flowchartData.operators)) {
//               if (flowchartData.operators[comp].type.componentInstanceId === datas.instanceId) {
//                 switch (datas.message) {
//                   case 'start':
//                     this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
//                       `pipelineAllData.snackBar.started_successfully`), "", { type: 'success' });
//                     flowchartData.operators[comp].type.action = 'start';
//                     flowchartData = this.setDbSyncBroder(flowchartData, comp, 'start');
//                     break;
//                   case 'stop':
//                     this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
//                       `pipelineAllData.snackBar.stopped_successfully`), "", { type: 'success' });
//                     flowchartData.operators[comp].type.action = 'stop';
//                     flowchartData = this.setDbSyncBroder(flowchartData, comp, 'stop');
//                     break;
//                   case 'running':
//                     flowchartData.operators[comp].type.action = 'start';
//                     break;
//                   case 'inactive':
//                     flowchartData.operators[comp].type.action = 'stop';
//                     break;
//                   default: break;
//                 }
//               }
//             }
//             $flowchart.flowchart('setDBOperatorData', flowchartData);
//           } else if (datas.key === data) {
//             if (this.users && this.users.length > 0) {
//               let user = this.users.find(user => user.id === parseInt(datas.updatedBy));
//               if (user && user.userName) {
//                 this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                   `pipelineAllData.snackBar.pipeline_updated_by`) + ` ${user.userName}`, "", {
//                   type: 'success',
//                   verticalPosition: 'top',
//                   horizontalPosition: 'center'
//                 });
//                 this.isUnsavedData = true;
//                 if (!this.isPromptShown) {
//                   this.isPromptShown = true
//                   const dialogConfiguration = {
//                     title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
//                     content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_you_want_to_refresh`),
//                     action: 'refresh-pipeline',
//                     reset: '*',
//                     showClose: false
//                   };
//                   const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//                     width: '380px',
//                     data: dialogConfiguration,
//                     disableClose: true
//                   });

//                   dialogRef.afterClosed().subscribe(result => {
//                     if (result.success && result.action === 'refresh-pipeline') {
//                       this.checkAndloadPipeline()
//                     }
//                     this.isPromptShown = false
//                   })
//                 }
//               }
//             }
//           } else if (datas.key.includes('_alerts')) {
//             const $flowchart = $('#dp_flowchart');
//             const flowchartData = $flowchart.flowchart('getData');
//             for (const comp of Object.keys(flowchartData.operators)) {
//               if (flowchartData.operators[comp].type.componentInstanceId === datas.instanceId) {
//                 switch (datas.alertAction) {
//                   case 'failed':
//                     this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
//                       `pipelineAllData.snackBar.is_failed`), "", { type: 'success' });
//                     flowchartData.operators[comp].type.alertAction = 'failed';
//                     break;
//                   case 'ignore':
//                     this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
//                       `pipelineAllData.snackBar.failure_ignored`), "", { type: 'success' });
//                     flowchartData.operators[comp].type.alertAction = 'ignore';
//                   case 'ignoreforever':
//                     this.snackBarService.open(`${flowchartData.operators[comp].type.name} ` + this.TranslatePipeService.BDBtranslateService(
//                       `pipelineAllData.snackBar.failure_ignored`), "", { type: 'success' });
//                     flowchartData.operators[comp].type.alertAction = 'ignoreforever';
//                   default: break;
//                 }
//               }
//             }
//             $flowchart.flowchart('setDBOperatorData', flowchartData);
//           }
//         });
//         WebSocketinit.onclose = (async (evt) => {
//           this.WebsocketConnectORreConnect();
//         });
//       }
//     } catch (err) {
//     }
//   }

//   setDbSyncBroder(flowchartData, comp, type) {
//     for (const link of Object.keys(flowchartData.links)) {
//       if (flowchartData.links[link].fromOperator === flowchartData.operators[comp].type.UiId) {
//         const toOperator = flowchartData.operators[flowchartData.links[link].toOperator];
//         if (toOperator.type?.eventType === 'dbsync') {
//           flowchartData.operators[flowchartData.links[link].toOperator].type.action = type;
//         }
//       }
//     }
//     return flowchartData;
//   }

//   toggleEvent() {
//     this.openEventPanel = !this.openEventPanel;
//     this.rightPanel = this.openEventPanel ? 'open' : 'closed';
//     if(this.navigatorLan === 'ar'){
//     this.rightPanelStyle.right = this.rightPanel === 'open' ? '65.7rem' : '0px';
//     }else{
//       this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
//     }
//     this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
//     this.propPannelWidth();
//     this.openLogsPanel = false;
//     this.finderPanel = false;
//   }

//   toggleLog() {
//     this.openLogsPanel = !this.openLogsPanel;
//     this.rightPanel = this.openLogsPanel ? 'open' : 'closed';
//     if(this.navigatorLan === 'ar'){
//       this.rightPanelStyle.right = this.rightPanel === 'open' ? '65.7rem' : '0px';
//     }else{
//       this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
//     }
//     this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
//     this.propPannelWidth();
//     this.logTabIndex = 0;
//     this.openEventPanel = false;
//     this.finderPanel = false;
//     if (this.openLogsPanel)
//       this.refreshLogs();
//   }

//   toggleFinder() {
//     this.finderPanel = !this.finderPanel;
//     this.rightPanel = this.finderPanel ? 'open' : 'closed';
//     this.rightPanelStyle.right = this.rightPanel === 'open' ? '15px' : '0px';
//     this.rightPanelStyle.display = this.rightPanel === 'open' ? 'block' : 'none';
//     this.propPannelWidth();
//     this.openLogsPanel = false;
//     this.openEventPanel = false;
//   }

//   onUnselectComponent(event) {
//     this.rightPanel = 'closed';
//     this.rightPanelStyle.right = '0px';
//     this.rightPanelStyle.display = 'none';
//     this.openEventPanel = false;
//     this.openLogsPanel = false;
//     this.finderPanel = false;
//     if ((event.action === 'operator-deselected' && this.selectedComponent && !this.selectedComponent.data.type.hasOwnProperty('isLink'))
//       || (event.action === 'link-deselected' && this.selectedComponent &&
//         !this.selectedComponent.data.type.hasOwnProperty('componentId'))) {
//     } else {
//       this.hideProperty = false;
//     }
//     if (this.selectedComponent) {
//       const hidePropertyPanel = this.checkSaveChanges()
//       if (hidePropertyPanel) {
//         this.changeSplitArea('Bottom');
//       }
//       this.componentSelected = undefined;
//       // const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
//       // if (comp['success']) {
//       //   const tempdata = sessionStorage.getItem('com.pipeline') || '';
//       //   if (tempdata && tempdata !== 'null') {
//       //     const dupData = JSON.parse(this.base64Service.decode(tempdata));
//       //     let hidePropertyPanel = this.checkForSaveOldComponents(dupData);
//       //     if (hidePropertyPanel) {
//       //       this.changeSplitArea('Bottom');
//       //     }
//       //     this.componentSelected = undefined;
//       //   }
//       // }
//     }
//   }

//   onDeleteLink(event) {
//     this.rightPanel = 'closed';
//     this.rightPanelStyle.right = '0px';
//     this.rightPanelStyle.display = 'none';
//     this.openEventPanel = false;
//     this.openLogsPanel = false;
//     this.finderPanel = false;
//     if (event.action === 'link-deleted') {
//       this.hideProperty = true;
//       this.changeSplitArea('Bottom');
//       const link = this.editorService.getLinkDataById(event.linkid);
//       if (link['success'] && !this.updateSharedEventRecord) {
//         let operator = this.editorService.getOperator(link['data'].fromOperator);
//         if (this.previousDeletedComponentId) {
//           if ((this.previousDeletedComponentId == link['data'].fromOperator) &&
//             operator &&
//             operator.type.eventName &&
//             this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
//             delete this.sharedEventRecord[operator.type.eventName];
//           } else if (operator && operator.type && operator.type.eventName && this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
//             this.sharedEventRecord[operator.type.eventName] = this.sharedEventRecord[operator.type.eventName] - 1;
//           }
//         } else if (operator && operator.type && operator.type.eventName && this.sharedEventRecord.hasOwnProperty(operator.type.eventName)) {
//           this.sharedEventRecord[operator.type.eventName] = this.sharedEventRecord[operator.type.eventName] - 1;
//         }
//         const linkId = link['data'].fromOperator;
//         this.editorService.removeInOutBinding(link['data']);
//         this.editorService.setJoinMetaData(linkId);
//       }
//       this.updateSharedEventRecord = false;
//       this.previousDeletedComponentId = undefined;
//     }
//   }

//   onComponentSelect(component) {
//     this.componentSelected = component.id;
//     let hideSaveDialog = true;
//     if (component.data.type.componentId === 'comp_15318103848991875' &&
//       component.misc.inputComponents.length > 0 &&
//       Object.keys(component.data.properties.inputs).length !== component.misc.inputComponents.length) {
//       this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.snackBar.connect_event_to_component`), 'Try Again!', { type: 'error' });
//       component.onReturn(false);
//       return false;
//     }
//     // this.propertyPanel.nativeElement.scrollTop = 0;
//     if ((component.data.type.componentId === 'comp_15429708103189102' ||
//       component.data.type.componentId === 'comp_15456250333401748' ||
//       component.data.type.componentId === 'comp_15596271157114932') &&
//       Object.keys(component.data.properties.outputs).length > 1 &&
//       Object.keys(component.data.properties.outputs).length !== component.misc.outputComponents.length) {
//       let snackbarRef = this.snackBar.open(this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.snackBar.connect_event_to_component`), 'Remove Event', {
//         duration: 5000,
//         horizontalPosition: "center",
//         panelClass: ["dp-toast-warning"],
//         verticalPosition: "top"
//       });
//       snackbarRef.onAction().subscribe(() => {
//         this.selectedComponent = component;
//         this.removeFlowChartLink();
//       });
//       component.onReturn(false);
//       return false;
//     }
//     if (this.selectedComponent) {
//       hideSaveDialog = this.checkSaveChanges();
//       if (!hideSaveDialog) {
//         component.onReturn(false);
//       }
//       // const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
//       // if (comp['success']) {
//       //   const tempdata = sessionStorage.getItem('com.pipeline') || '';
//       //   if (tempdata && tempdata !== 'null') {
//       //     let dupData = JSON.parse(this.base64Service.decode(tempdata));
//       //     hideSaveDialog = this.checkForSaveOldComponents(dupData);
//       //     if (hideSaveDialog) {
//       //       this.selectedComponent = component;
//       //       if (dupData) {
//       //         dupData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
//       //         if (dupData) {
//       //           this.selectedComponent['data']['type']['componentInstanceId'] = dupData.data.data.componentInstanceId;
//       //         }
//       //       } else {
//       //         this.selectedComponent['data']['changeFlag'] = true;
//       //       }
//       //     } else {
//       //       component.onReturn(false);
//       //     }
//       //   }
//       // } else {
//       //   hideSaveDialog = this.checkForSaveNewComponents()
//       // }
//     }
//     if (hideSaveDialog) {
//       this.selectedComponent = component;
//       this.savePipelineFlag = false;
//       this.notifyService.notifyElement(component);
//       this.hideProperty = false;
//       this.changeSplitArea('Bottom');
//       setTimeout(() => {
//         this.changeSplitArea('Center');
//       }, 500);
//       if (this.openEventPanel)
//         this.toggleEvent();
//       if (this.openLogsPanel)
//         this.toggleLog();
//       if (component.hasOwnProperty('onReturn')) {
//         component.onReturn(true);
//       }
//     }
//   }

//   checkForSaveNewComponents(actionType?: string) {
//     const uiFlowchart = JSON.parse(sessionStorage.getItem('ui.flowchart'))
//     const isTask = uiFlowchart.operators.hasOwnProperty(this.selectedComponent.id)
//     const currentComponent = JSON.parse(sessionStorage.getItem('currentComponent'));
//     if (isTask && currentComponent && currentComponent.id === this.selectedComponent.id &&
//       this.selectedComponent && this.selectedComponent?.data?.type?.componentId &&
//       !this.selectedComponent?.data?.type?.componentInstanceId &&
//       this.propertyComponentComponent &&
//       this.propertyComponentComponent.isDynamicFormValid &&
//       this.propertyComponentComponent.isAdvancedFormValid &&
//       this.propertyComponentComponent.isScriptValid &&
//       this.propertyComponentComponent.isValidationSuccess) {
//       const dialogConfiguration = {
//         title:this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`) ,
//         content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedComponent.title + ' ?',
//         actionType,
//         action: 'save-metainfo',
//         reset: 'discard-metainfo',
//         showClose: false
//       };
//       this.confirmationDialog(dialogConfiguration);
//       return false;
//     } else {
//       return true;
//     }
//   }

//   checkForSaveOldComponents(dupData, actionType?: string) {
//     if (dupData && this.selectedComponent) {
//       const previousData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
//       const formData = JSON.parse(sessionStorage.getItem('currentComponent'));
//       if (formData && previousData && formData?.id === previousData?.id) {
//         this.helperService.removeKeyFromObject(formData.basicInfo.componentMetaData, 'undefined');
//         const data = { formData: {}, component: {} };
//         data['formData']['metaInfo'] = formData.basicInfo.componentMetaData;
//         data['component']['componentId'] = formData.componentId;
//         data['component']['componentType'] = previousData.data.data.componentType;
//         data['component']['componentGroup'] = previousData.data.uiJson.data.type.componentGroup;
//         if (formData.advancedDynamicInfo && Object.keys(formData.advancedDynamicInfo).length > 0) {
//           data['formData']['metaInfo']['hasMultiInOut'] = formData.advancedDynamicInfo.hasMultiInOut;
//           data['formData']['metaInfo']['multiInOut'] = formData.advancedDynamicInfo.inputsConfiguration;
//         }
//         const compData = this.metaGeneratorService.generate(data);
//         this.helperService.removeUndefinedFromObject(compData);
//         formData.basicInfo?.batchWindow ? formData.basicInfo?.batchWindow : formData.basicInfo.batchWindow = ''
//         if ((previousData && formData.componentId === previousData.data.data.componentId) &&
//           (formData.id === previousData.id) &&
//           (!_.isEqual(compData['data'], previousData['data']['data'].componentMetaData)) ||
//           // (formData.basicInfo.batchWindow !== null && formData.basicInfo.batchWindow !== previousData.data.data.batchWindow) ||
//           formData.basicInfo.pipelineType != previousData.data.data.invocationMethodType ||
//           formData.basicInfo?.failoverEvent != previousData.data.data?.onFailure ||
//           formData.basicInfo?.batchWindow != previousData.data.data?.batchWindow ||
//           formData.basicInfo?.isDynamicAllocationEnabled != previousData.data.data?.isDynamicAllocationEnabled ||
//           formData.basicInfo?.componentDesc != previousData.data.data?.componentDesc ||
//           (formData.basicInfo?.deploymentType === 'spark' && formData.basicInfo?.partitioningFactor != previousData.data.data?.partitioningFactor) ||
//           (this.propertyComponentComponent && this.propertyComponentComponent.confChanged)
//         ) {
//           if (formData.componentId === 'comp_15397756183951040' && compData['data']['scriptName'] === previousData['data']['data']['componentMetaData']['scriptName']) {
//             // only checking if data prep script runner script name is changed...
//           } else if ((formData.componentId === 'comp_15415736045820945' || formData.componentId === 'comp_154157360458209451') && formData['dynamicInfo']['pythonmodelName'] === previousData['data']['data']['componentMetaData']['pythonmodelId']) {
//             //only checking if python model name is changed..
//           } else if (formData.componentId === 'comp_154157360458209459' && formData['dynamicInfo']['pythonmodelName'] === previousData['data']['data']['componentMetaData']['pythonmodelName']) {
//             //only checking if python custom script is changed..
//           } else if (formData.componentId === 'comp_15319949641608234' && formData['dynamicInfo']['rmodelName'] === previousData['data']['data']['componentMetaData']['rmodelId']) {
//             //only checking if python model name is changed..
//           } else if (formData.componentId === 'comp_15319949680635820' && formData['dynamicInfo']['sparkmodelName'] === previousData['data']['data']['componentMetaData']['sparkmodelName']) {
//             //only checking if python model name is changed..
//           } else if (formData.componentId === 'comp_16449201586344539' || formData.componentId === 'comp_16497625128304504') {
//             //not checking for ds model runner.
//           } else if (formData.componentId === 'comp_16738668355077191' && (this.findChangedKeys(compData['data'], previousData['data']['data'].componentMetaData) === 'badRecordsEvent')) {
//             //not checking for badRecordsEvent in schema validator.
//           }
//           else {
//             const dialogConfiguration = {
//               title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
//               content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`)  + this.selectedComponent.title + ' ?',
//               actionType,
//               action: 'save-metainfo',
//               reset: 'discard-metainfo',
//               showClose: false
//             };
//             this.confirmationDialog(dialogConfiguration);
//             sessionStorage.removeItem('currentComponent');
//             return false;
//           }
//         }
//         return true;
//       }
//       return true;
//     } else {
//       return true;
//     }
//   }

//   findChangedKeys(obj1, obj2) {
//     const changedKeys = [];
//     for (const key in obj1) {
//       if (obj1.hasOwnProperty(key) && obj2.hasOwnProperty(key) && obj1[key] !== obj2[key]) {
//         changedKeys.push(key);
//       }
//     }
//     return changedKeys ? changedKeys[0] : '';
//   }

//   openCloseCompPanel() {
//     this.compPanel = (this.compPanel === 'open' ? 'closed' : 'open');
//     if (this.compPanel === 'closed') {
//       this.compPanelStyle['margin-left'] = '0px';
//       if (this.ngFlowchartComponent) {
//         this.ngFlowchartComponent.leftPadding = '0rem';
//       }
//       setTimeout(() => {
//         this.showOpenCompPanel = true
//         if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft && this.screenSize === 'Top') {
//           this.propertyComponentComponent.nameMarginLeft = '1.9rem';
//         }
//       }, 100);
//     } else {
//       this.compPanelStyle['margin-left'] = '5px';
//       if (this.ngFlowchartComponent) {
//         this.ngFlowchartComponent.leftPadding = '18.4rem';
//       }
//       setTimeout(() => {
//         if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft)
//           this.propertyComponentComponent.nameMarginLeft = '0rem';
//       }, 100);
//       this.showOpenCompPanel = false
//     }
//   }

//   propPannelWidth() {
//     if (this.compPanel === 'open' && this.rightPanel === 'open') {
//       {
//         this.propPanelStyle.width = `calc(100% - (${this.boxWidth18 + .5}rem + ${this.boxWidth23 + .2}rem))`;
//         this.propPanelStyle.left = this.navigatorLan !== 'ar' ?  `${this.boxWidth18 + .2}rem` : `${this.boxWidth23 + .2}rem`;
//         this.propPanelStyle.right = this.navigatorLan === 'ar' ? `${this.boxWidth18 + .2}rem` : `${this.boxWidth23 + .2}rem`
//       }
//     } else if (this.compPanel === 'open' && this.rightPanel === 'closed') {
//       {
//         this.propPanelStyle.width = `calc(100% - ${this.boxWidth18 + .5}rem)`;
//         this.propPanelStyle.left = this.navigatorLan !== 'ar' ?  `${this.boxWidth18 + .2}rem` : '0';
//         this.propPanelStyle.right = this.navigatorLan === 'ar' ? `${this.boxWidth18 + .2}rem` : `0`
//       }
//     } else if (this.compPanel === 'closed' && this.rightPanel === 'open') {
//       {
//         this.propPanelStyle.width = `calc(100% - ${this.boxWidth23 + .5}rem)`;
//         this.propPanelStyle.left = this.navigatorLan !== 'ar' ?  `0` : `${this.boxWidth23 + .2}rem`;
//         this.propPanelStyle.right = this.navigatorLan === 'ar' ? '0' : `${this.boxWidth23 + .2}rem`
//       }
//     } else {
//       {
//         this.propPanelStyle.width = `100%`;
//         this.propPanelStyle.left = `0`;
//         this.propPanelStyle.right = `0`
//       }
//     }
//   }

//   zoomIn(e) {
//     this.ngFlowchartComponent.zoomIn(e);
//     this.possibleZooms = this.ngFlowchartComponent.possibleZooms
//     this.currentZoom = this.ngFlowchartComponent.currentZoom
//   }

//   zoomOut(e) {
//     this.ngFlowchartComponent.zoomOut(e);
//     this.possibleZooms = this.ngFlowchartComponent.possibleZooms
//     this.currentZoom = this.ngFlowchartComponent.currentZoom
//   }

//   splitpropertypanel(screenSize) {
//     let isChanges = true
//     if (screenSize === 'Bottom') {
//       isChanges = this.checkSaveChanges();
//     }
//     if (isChanges) {
//       this.changeSplitArea(screenSize);
//     }
//   }

//   changeSplitArea(screenSize) {
//     this.screenSize = screenSize;
//     this.propPannelWidth();
//     switch (screenSize) {
//       case 'Top': {
//         this.propPanelStyle.height = 'calc(100vh - 82px)';
//         this.propPanelStyle.display = 'block';
//         this.showArea2 = false;
//         setTimeout(() => {
//           if (this.showOpenCompPanel) {
//             this.propertyComponentComponent.nameMarginLeft = '1.9rem';
//           } else {
//             this.propertyComponentComponent.nameMarginLeft = '0rem';
//           }
//         }, 100);
//         break;
//       }
//       case 'Bottom': {
//         this.propPanelStyle.height = '0px';
//         this.propPanelStyle.display = 'none';
//         this.showArea2 = true;
//         break;
//       }
//       case 'Center': {
//         this.propPanelStyle.height = '60vh';
//         this.propPanelStyle.display = 'block';
//         this.showArea2 = false;
//         setTimeout(() => {
//           if (this.propertyComponentComponent) {
//             this.propertyComponentComponent.nameMarginLeft = '0rem';
//           }
//         }, 100);
//         break;
//       }
//     }
//   }

//   onDragProgress(event) {
//     if (event.sizes[0] > 96) {
//       this.changeSplitArea('Bottom');
//     }
//     if (event.sizes[1] > 96) {
//       this.changeSplitArea('Top');
//     }
//   }

//   deleteSelectedItem(selectedComponent): void {
//     /** Delete component and link */
//     this.changeSplitArea('Bottom');
//     this.ngFlowchartComponent.deleteSelected();
//     this.editorService.deleteComponent(selectedComponent.id);
//     this.hideProperty = true;
//     this.savePipelineFlag = false;
//   }

//   onSaveEventProperty(event) {
//     this.selectedEvent = event;
//     this.ngFlowchartComponent.renameSelectedEvent(event);
//     this.checkConnectionService = false;
//     this.updatePipeline();
//     setTimeout(() => {
//       this.checkConnectionService = true;
//     }, 2000);
//   }

//   private getWorkflowJson(pipelineId: string) {
//     return {
//       pipelineId: pipelineId,
//       workFlowJson: this.editorService.getWorkflowJson()
//     };
//   }

//   processPipelineSaveResult(savePipeline) {
//     this.pipelineInfo = savePipeline['data'];
//     sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
//     const lStorage = JSON.parse(sessionStorage['ui.flowchart']);
//     const componentList = this.pipelineInfo['components'];
//     for (const comp of componentList) {
//       if (lStorage.operators[comp.UiId] && lStorage.operators[comp.UiId].type) {
//         lStorage.operators[comp.UiId].type.action = comp.action;
//         lStorage.operators[comp.UiId].type.invocationMethodType = comp.invocationMethodType;
//         lStorage.operators[comp.UiId].type.componentInstanceId = comp.componentInstanceId;
//         lStorage.operators[comp.UiId].type.gUid = comp.gUid;
//       }
//     }
//     sessionStorage.setItem('ui.flowchart', JSON.stringify(lStorage));
//     let data = sessionStorage.getItem('com.pipeline') || '';
//     if (data && data !== 'null') {
//       data = this.base64Service.decode(data);
//       const cpData = JSON.parse(data);
//       for (const comp of cpData) {
//         if (lStorage.operators[comp.id] && lStorage.operators[comp.id]) {
//           comp.data.data.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
//           comp.data.uiJson.data.type.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
//           comp.data.uiJson.data.type.gUid = lStorage.operators[comp.id].type.gUid;
//           comp.data.uiJson.data.type.action = lStorage.operators[comp.id].type.action;
//           comp.data.data.action = lStorage.operators[comp.id].type.action;
//           comp.data.data.gUid = lStorage.operators[comp.id].type.gUid;
//         }
//         if (comp.data.data.changeFlag) {
//           delete comp.data.data.changeFlag;
//         }
//       }
//       const $flowchart = $('#dp_flowchart');
//       const flowchartData = $flowchart.flowchart('getData');
//       for (const comp of Object.keys(flowchartData.operators)) {
//         if (lStorage.operators[comp] && lStorage.operators[comp].type) {
//           flowchartData.operators[comp].type.componentInstanceId = lStorage.operators[comp].type.componentInstanceId;
//           flowchartData.operators[comp].type.gUid = lStorage.operators[comp].type.gUid;
//           flowchartData.operators[comp].type.action = lStorage.operators[comp].type.action;
//           flowchartData.operators[comp].type.invocationMethodType = lStorage.operators[comp].type.invocationMethodType;
//         }
//         if (flowchartData.operators[comp].type.eventType === 'dbsync') {
//           flowchartData.operators[comp].type.action = ''
//         }
//         for (const link of Object.keys(flowchartData.links)) {
//           if (flowchartData.links[link].fromOperator === flowchartData.operators[comp].type.UiId) {
//             const toOperator = flowchartData.operators[flowchartData.links[link].toOperator];
//             if (toOperator.type?.eventType === 'dbsync') {
//               flowchartData.operators[flowchartData.links[link].toOperator].type.action = flowchartData.operators[comp].type.action;
//             }
//           }
//         }
//       }
//       $flowchart.flowchart('setDBOperatorData', flowchartData);
//       sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(cpData)));
//       this.editorService.setPipelineComponentsData();
//     }
//     this.changeSplitArea('Bottom');
//     this.savePipelineFlag = true;
//     if (sessionStorage.getItem('com.pipeline') && sessionStorage.getItem('com.pipeline') !== 'null' && sessionStorage.getItem('com.pipeline') !== '{}') {
//       this.workflowService.updateWorkflow(this.getWorkflowJson(this.pipelineInfo.pipelineId)).subscribe(workFlow => {
//         if (workFlow.success) {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.pipeline_updation_success`), '', {
//             type: 'success'
//           });
//         } else {
//           this.snackBarService.open(workFlow.message, '', {
//             type: 'success'
//           });
//         }
//       })
//     }
//     this.getPipelineById(this.pipelineInfo.pipelineId);
//   }

//   private invokePipelineCreation(body: IPipeline, type: string, navigate?) {
//     this.activatePipelineIcon = true;
//     this.compSaveDiff = [];
//     forkJoin({
//       savePipeline: this.pipelineService[type](body),
//       saveWorkFlow: this.workflowService.updateWorkflow(this.getWorkflowJson(body.pipelineId))
//     })
//       .subscribe(({ savePipeline, saveWorkFlow }) => {
//         if (savePipeline['success'] && (saveWorkFlow || '')['success'] &&
//           savePipeline['message'] !== 'Operation denied' && (saveWorkFlow || '')['message'] !== 'Operation denied') {
//           this.processPipelineSaveResult(savePipeline);
//           this.componentConfigurationService.setDPComponentConfig(this.pipelineInfo.pipelineId);
//           if (this.newVersions) {
//             this.getPipelineVersion(this.pipelineInfo.pipelineId)
//           }
//           this.updateLoader = false;
//           if (navigate) {
//             setTimeout(() => {
//               this.router.navigateByUrl(`/${this.urlNavigate}`)
//             }, 500);
//           }
//         } else {
//           if (savePipeline['message'] === 'Operation denied' || (saveWorkFlow || '')['message'] === 'Operation denied') {
//             sessionStorage.clear();
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
//               type: 'error'
//             });
//             this.updateLoader = false;
//             setTimeout(() => {
//               this.router.navigateByUrl('pipelines');
//             }, 1000);
//           } else {
//             const msg = `${!saveWorkFlow.success ? saveWorkFlow?.message : ''} ${(!saveWorkFlow.success && !savePipeline['success']) ? ' & ' : ''} ${!savePipeline['success'] ? savePipeline['message'] : ''}`
//             this.snackBarService.open(msg, 'Please try again!', {
//               type: 'error'
//             });
//             this.updateLoader = false;
//             this.savePipelineFlag = false;
//           }
//         }
//         if (this.updateActivateLoader) {
//           this.activateDeactivatePipeline()
//           this.updateActivateLoader = false;
//         }

//       }, error => {
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
//           type: 'error'
//         });
//         this.savePipelineFlag = false;
//         this.updateLoader = false;
//       });
//   }

//   checkSaveChanges(changeType = '') {
//     let saveChange = true;
//     if (this.selectedComponent) {
//       const comp = this.editorService.getComponentDataById(this.selectedComponent.id);
//       if (comp.success) {
//         const tempdata = sessionStorage.getItem('com.pipeline') || '';
//         if (tempdata && tempdata !== 'null') {
//           const dupData = JSON.parse(this.base64Service.decode(tempdata));
//           saveChange = this.checkForSaveOldComponents(dupData, changeType);
//         }
//       } else {
//         saveChange = this.checkForSaveNewComponents(changeType);
//       }
//     }
//     return saveChange;
//   }

//   updatePipeline(navigate = false) {
//     if (this.propertyComponentComponent && this.propPanelStyle.display === 'block' && this.selectedComponent) {
//       const saveChanges = this.checkSaveChanges('update');
//       if (!saveChanges) {
//         return;
//       }
//     }
//     this.updateLoader = true;
//     this.pipelineService.getPipelineById(this.pipelineInfo.pipelineId).subscribe(
//       res => {
//         if (res && res.hasOwnProperty('success') && res['success']) {
//           this.pipelineInfo = res.data;
//           if (this.pipelineInfo && this.pipelineInfo != null && this.pipelineInfo.pipelineId) {
//             this.updateLoader = true;
//             const components = this.editorService.getAllComponentMetadata();
//             if (components) {
//               for (let i = 0; i < components.length; i++) {
//                 const e = components[i];
//                 const compIdx = this.pipelineInfo.components.findIndex(c => c.UiId === e.UiId);
//                 e.alertAction = compIdx > -1 ? this.pipelineInfo.components[compIdx].alertAction : '';
//                 if (!e['inEvent']) {
//                   e['inEvent'] = '';
//                 }
//                 /*checking if the component has changes so as to change the action to 'refresh' and add component instance id*/
//                 if (this.pipelineInfo.isRunning) {
//                   if (e.invocationMethodType === 'batch') {
//                     e.action = compIdx > -1 ? this.pipelineInfo.components[compIdx].action : 'stop';
//                   } else {
//                     e.action = 'start';
//                   }
//                 } else {
//                   e.action = 'stop';
//                 }
//                 delete e.changeFlag;
//                 /** Now not checking precondition. Once server side implements that we need to
//                  * check 'preConditionCheck' true or false.
//                  */
//                 if (e.hasOwnProperty('preConditionCheck')) {
//                   e['preConditionCheck'] = 'None';
//                 }
//                 if (e.componentMetaData && e.componentMetaData.partitionColumns) {
//                   if (typeof (e.componentMetaData.partitionColumns[0]) === 'object') {
//                     let tempPCObj = [];
//                     e.componentMetaData.partitionColumns.forEach(pc => tempPCObj.push(pc.name));
//                     e.componentMetaData.partitionColumns = tempPCObj;
//                   }
//                 }
//                 if (e.componentMetaData && e.componentMetaData.writerPartitionKey) {
//                   if (typeof (e.componentMetaData.writerPartitionKey[0]) === 'object') {
//                     let tempPCObj = [];
//                     e.componentMetaData.writerPartitionKey.forEach(pc => tempPCObj.push(pc.name));
//                     e.componentMetaData.writerPartitionKey = tempPCObj;
//                   }
//                 }
//               };
//             }
//             const body: IPipeline = {
//               pipelineId: this.pipelineInfo.pipelineId,
//               pipelineDefinition: {
//                 name: this.pipelineInfo.pipelineDefinition.name,
//                 desc: this.pipelineInfo.pipelineDefinition.desc,
//               },
//               enableLogs: this.pipelineInfo.enableLogs,
//               logDestinationType: this.pipelineInfo.logDestinationType,
//               logType: this.pipelineInfo.logType,
//               resourceLimit: this.pipelineInfo.resourceLimit || 'medium',
//               components: components || [],
//               createdFrom: 1
//             };
//             const uiFlowChart = sessionStorage.getItem('ui.flowchart');
//             const operators = JSON.parse(uiFlowChart).operators;
//             let missingMetaInfo = []
//             if (operators) {
//               for (const [v1, v2] of Object.entries(operators)) {
//                 if (v2['type']['invocationMethodType']) {
//                   if (components && components.length > 0) {
//                     const idx = components.findIndex(c => c.UiId === v1)
//                     if (idx === -1) {
//                       missingMetaInfo.push(v2['properties']['title'])
//                     }
//                   } else {
//                     missingMetaInfo.push(v2['properties']['title'])
//                   }
//                 }
//               }
//             }
//             if (missingMetaInfo && missingMetaInfo.length > 0) {
//               this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                 `pipelineAllData.snackBar.meta_Information_is_missing_for`) + ` ${missingMetaInfo.toString()}`, '', { type: 'error' });
//               this.updateLoader = false;
//             } else if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
//               this.comPipelineUpdate(body, navigate);
//             } else {
//               this.invokePipelineCreation(body, 'updatePipeline', navigate);
//             }
//           }
//         } else {
//           this.updateLoader = true;
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.unable_to_get_Pipeline_service`), 'Try again!', { type: 'error' });
//         }
//       }, err => {
//         this.updateLoader = true;
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.unable_to_get_Pipeline_service`), 'Try again!', { type: 'error' });
//       })

//   }
//   private comPipelineUpdate(body, navigate?) {
//     this.editorService.saveComponentsToStorage()
//     if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
//       this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.snackBar.unable_to_update_workflow_Please_try_again`), '', { type: 'error' });
//       this.updateLoader = false;
//     } else {
//       this.invokePipelineCreation(body, 'updatePipeline', navigate);
//     }
//   }
//   private invokePipelineDeletion() {
//     if (this.pipelineInfo && this.pipelineInfo != null && this.pipelineInfo.pipelineId) {
//       this.pipelineService.deletePipeline(this.pipelineInfo.pipelineId).subscribe(
//         result => {
//           if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.pipeline_deleted`), '', { type: 'success' });
//           } else {
//             if (result['message'] === 'Operation denied') {
//               this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                 `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
//                 type: 'error'
//               });
//             } else {
//               this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                 `pipelineAllData.snackBar.error_Service_not_responding`), 'Try Again!', { type: 'error' });
//             }
//           }
//         },
//         error => {
//           if (error && error.error.message) {
//             this.snackBarService.open(error.error.message, 'Try Again!', { type: 'error' });
//           } else {
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
//           }
//         }
//       );
//     }
//   }

//   deletePipeline() {
//     const dialogConfiguration = {
//       title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`) ,
//       content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_delete_pipeline`),
//       action: 'delete-pipeline',
//       reset: '-',
//       showClose: false
//     };
//     this.confirmationDialog(dialogConfiguration);
//   }

//   activateDeactivatePipeline(showSnackBarMsg = true) {
//     this.pipelineService.activeOrDeactivatePipeline(this.pipelineInfo).subscribe(
//       result => {
//         if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
//           const successMessage = (this.pipelineInfo.isRunning) ? this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.pipeline_deactivated`) : this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.pipeline_activated`);
//           if (showSnackBarMsg) {
//             this.snackBarService.open(successMessage, '', { type: 'success' });
//           }
//           this.activateLoader = false
//           this.pipelineInfo = result.data;
//           if (this.pipelineInfo?.isRunning) {
//             !this.openLogsPanel ? this.toggleLog() : '';
//             this.logTabIndex = 1;
//             if (this.advanceLogPanelComponent) {
//               this.advanceLogPanelComponent.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId)
//             }
//           }
//           sessionStorage.setItem('currentPipeline', JSON.stringify(this.pipelineInfo));
//           const lStorage = JSON.parse(sessionStorage['ui.flowchart']);
//           const componentList = this.pipelineInfo['components'];
//           for (const comp of componentList) {
//             lStorage.operators[comp.UiId].type.action = comp.action;
//             lStorage.operators[comp.UiId].type.componentInstanceId = comp.componentInstanceId;
//           }
//           sessionStorage.setItem('ui.flowchart', JSON.stringify(lStorage));
//           this.editorService.setAllComponentMetadataActions(lStorage.operators);
//           let data = sessionStorage.getItem('com.pipeline') || '';
//           if (data && data !== 'null') {
//             data = this.base64Service.decode(data);
//             const cpData = JSON.parse(data);
//             for (const comp of cpData) {
//               comp.data.data.componentInstanceId = lStorage.operators[comp.id].type.componentInstanceId;
//               comp.data.data.action = lStorage.operators[comp.id].type.action;
//             }
//             sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(cpData)));
//             const $flowchart = $('#dp_flowchart');
//             const flowchartData = $flowchart.flowchart('getData');
//             for (const comp of Object.keys(flowchartData.operators)) {
//               flowchartData.operators[comp].type.componentInstanceId = lStorage.operators[comp].type.componentInstanceId;
//               flowchartData.operators[comp].type.action = lStorage.operators[comp].type.action;
//               flowchartData.operators[comp].type.invocationMethodType = lStorage.operators[comp].type.invocationMethodType;
//               if (flowchartData.operators[comp].type.eventType === 'dbsync') {
//                 flowchartData.operators[comp].type.action = ''
//               }
//               for (const link of Object.keys(flowchartData.links)) {
//                 if (flowchartData.links[link].toOperator === flowchartData.operators[comp].type.UiId) {
//                   const fromOperator = flowchartData.operators[flowchartData.links[link].fromOperator];
//                   if (flowchartData.operators[comp].type?.eventType === 'dbsync') {
//                     flowchartData.operators[comp].type.action = lStorage.operators[fromOperator.type.UiId].type.action;
//                   }
//                 }
//               }
//             }
//             $flowchart.flowchart('setDBOperatorData', flowchartData);
//           }
//           this.setPipelineTitle(this.pipelineInfo);
//         } else {
//           if (result['message'] === 'Operation denied') {
//             sessionStorage.clear();
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
//               type: 'error'
//             });
//             setTimeout(() => {
//               this.router.navigateByUrl('pipelines');
//             }, 1000);
//           } else {
//             const resultObject = (result && result.hasOwnProperty('message')) ?
//               { message: result.message, action: '' } : {
//                 message: this.TranslatePipeService.BDBtranslateService(
//                   `pipelineAllData.snackBar.error_Service_not_responding`), action: 'Try Again!'
//               };
//             if (showSnackBarMsg) {
//               this.snackBarService.open(resultObject.message, resultObject.action, { type: 'error' });
//             }
//             this.activateLoader = false
//             this.checkAndloadPipeline();
//           }
//         }
//       },
//       error => {
//         if (showSnackBarMsg) {
//           this.activateLoader = false
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
//         }
//       }
//     );
//   }

//   activateOrDeactivatePipeline() {
//     if (this.compSaveDiff && this.compSaveDiff.length && !this.pipelineInfo.isRunning) {
//       let dialogConfiguration = {
//         title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
//         action: 'update&change-status',
//         content: this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.dialogConfig.pipeline_is_not_updated_Do_you_want_to_update_and_activate_Pipeline`
//         ),
//         reset: 'discard-update-status',
//         showClose: false
//       };
//       this.confirmationDialog(dialogConfiguration);
//     } else if (this.pipelineInfo != null && this.pipelineInfo.hasOwnProperty('pipelineId')) {
//       let dialogConfiguration = {
//         title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
//         action: 'activate/deactivate-pipeline',
//         reset: '*',
//         showClose: false
//       };
//       if (this.pipelineInfo.isRunning) {
//         dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.dialogConfig.do_you_want_to_deactivate_pipeline`
//         )
//       } else {
//         dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.dialogConfig.do_you_want_to_activate_pipeline`
//         )
//       }
//       this.confirmationDialog(dialogConfiguration);
//     }
//   }

//   private generateComponentMeta(basic: any, metadata: any) {
//     const component = this.selectedComponent.data.type;
//     if (this.selectedComponent.data.type.UiId !== this.selectedComponent.id) {
//       this.selectedComponent.data.type.UiId = this.selectedComponent.id;
//     }
//     const data: IPipelineComponent = {
//       componentId: component.componentId,
//       UiId: component.UiId,
//       componentInstanceId: component.componentInstanceId,
//       displayName: component.name,
//       deploymentType: component.deploymentType,
//       containerImageName: component.imageName,
//       containerImageVersion: component.version,
//       componentType: component.componentType,
//       invocationMethodType: basic.pipelineType,
//       componentDesc: basic.componentDesc,
//       preConditionCheck: basic.preConditionCheck || 'None',
//       isScheduled: basic.isSchedule || false,
//       cronExpression: basic.cronExpression || '',
//       imagePullSecretRefs: [],
//       action: (component.action) ? component.action : 'stop',
//       isDeploy: true,
//       inEvent: '',
//       onSuccess: '',
//       alertAction: component.alertAction || '',
//       onFailure: basic.failoverEvent || '',
//       batchWindow: basic.batchWindow ? basic.batchWindow.toString() : '',
//       outEvent: [],
//       componentMetaData: metadata,
//       isDynamicAllocationEnabled: basic.isDynamicAllocationEnabled ? basic.isDynamicAllocationEnabled : false
//     };

//     if (basic.pipelineType === 'batch') {
//       data['gracePeriod'] = basic.gracePeriod ? basic.gracePeriod.toString() : '60';
//     } else {
//       delete data['gracePeriod'];
//     }
//     if (basic.deploymentType === 'spark') {
//       data['partitioningFactor'] = basic.partitioningFactor ? parseInt(basic.partitioningFactor) : 1;
//     } else {
//       delete data['partitioningFactor'];
//     }
//     return {
//       uiJson: this.selectedComponent,
//       data: data
//     };
//   }

//   changeFlowChart(ev) {
//     const event = {
//       "componentId": this.selectedComponent.id,
//       "inputCount": ev.in,
//       "outputCount": ev.out
//     };
//     this.changeSplitArea('Bottom');
//     this.ngFlowchartComponent.inOutChange(event);
//     sessionStorage.setItem(this.selectedComponent.id + '_basicInfo', JSON.stringify(this.propertyComponentComponent.basicInfoForm.value));
//   }

//   changeOperatorColor(ev) {
//     this.ngFlowchartComponent.changeColor(ev);
//   }
//   changeInputFlowChart(ev) {
//     const event = {
//       "componentId": this.selectedComponent.id,
//       "inputCount": ev.in,
//       "outputCount": ev.out
//     };
//     this.ngFlowchartComponent.inOutChange(event);
//   }

//   removeFlowChartLink() {
//     const $flowchart = $('#dp_flowchart');
//     const flowchartData = $flowchart.flowchart('getData');
//     const inCount = Object.keys(flowchartData.operators[this.selectedComponent.id].properties.inputs).length;
//     const outCount = Object.keys(flowchartData.operators[this.selectedComponent.id].properties.outputs).length;
//     const event = {
//       "componentId": this.selectedComponent.id,
//       "inputCount": inCount,
//       "outputCount": outCount - 1
//     };
//     this.changeSplitArea('Bottom');
//     this.ngFlowchartComponent.inOutChange(event);
//     this.propertyComponentComponent.changeProperty(event.outputCount);
//   }

//   deleteLinkWithIndex(ev) {
//     const event = {
//       "componentId": this.selectedComponent.id,
//       "index": ev,
//     };
//     this.ngFlowchartComponent.deleteIndex(event);
//   }

//   confChangedEvent(ev) {
//     if (this.pipelineInfo.isRunning) {
//       const components = this.editorService.getAllComponentMetadata();
//       components.forEach(cp => {
//         if (cp.componentId === ev.componentId && cp.action === 'start') {
//           cp.changeFlag = true;
//         }
//       });
//       this.updatePipeline();
//     }
//   }

//   compActionEvent(ev, isClear = false) {
//     const components = this.editorService.getAllComponentMetadata();
//     let componentChanged = components.find(comp => comp.componentId === ev.componentId);
//     componentChanged.action = (componentChanged.action === 'start' ? 'stop' : 'start');
//   }

//   getPropertyFormData(ev: IFormData) {
//     const data = {
//       component: <IComponent>this.selectedComponent.data.type,
//       formData: ev
//     };
//     const metaData = this.metaGeneratorService.generate(data);
//     if (metaData.success) {
//       const pipelineComponentData = this.generateComponentMeta(ev.basicInfo, metaData['data']);
//       const tempdata = sessionStorage.getItem('com.pipeline') || '';
//       if (tempdata && tempdata !== 'null') {
//         if (this.base64Service.decode(tempdata)) {
//           let dupData = JSON.parse(this.base64Service.decode(tempdata));
//           dupData = dupData.find(tmp => tmp.id === this.selectedComponent.id);
//           if (dupData) {
//             pipelineComponentData['data']['changeFlag'] = this.checkDataChanges(dupData.data.data, pipelineComponentData.data);
//           } else {
//             pipelineComponentData['data']['changeFlag'] = true;
//           }
//         }
//       }
//       this.editorService.saveComponentMetaInfo(pipelineComponentData);
//       this.unUpdatedChanges(pipelineComponentData);
//       if (sessionStorage[this.selectedComponent.id + '_data'] &&
//         sessionStorage[this.selectedComponent.id + '_controls'] &&
//         sessionStorage[this.selectedComponent.id + '_basicInfo']) {
//         sessionStorage.removeItem(this.selectedComponent.id + '_basicInfo');
//         sessionStorage.removeItem(this.selectedComponent.id + '_data');
//         sessionStorage.removeItem(this.selectedComponent.id + '_controls');
//       }
//       this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.snackBar.component_properties_saved`), '', {
//         type: 'success'
//       });
//     } else {
//       if (metaData['data'] === 'selected column error!!!') {
//         //message come from helper service
//       } else
//         if (data.component.componentId === 'comp_16189203547484122' || data.component.componentId === 'comp_15318102542939136'
//           || data.component.componentId === 'comp_16576228771485847' || data.component.componentId === 'comp_17091158138578061'
//           || data.component.componentId === 'comp_17276943594572924'
//         ) {
//           switch (data.component.componentId) {
//             case 'comp_16189203547484122': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.specify_Collection_Name_or_Query`), 'Save Failed!!!', {
//               type: 'error'
//             });
//               break;
//             case 'comp_15318102542939136': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!!', {
//               type: 'error'
//             });
//               break;
//             case 'comp_16576228771485847': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!!', {
//               type: 'error'
//             });
//               break;
//             case 'comp_17091158138578061': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed!!!', {
//               type: 'error'
//             });
//               break;
//               case 'comp_17276943594572924': this.snackBarService.open('Specify Table Name or Query', 'Save Failed!!!', {
//                 type: 'error'
//               });
//                 break;
//           }
//           this.editorService.restrictPanelClose();
//         } else if (data.component.componentId === 'comp_15317537306302889') {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.save_Failed`), 'Specify Table Name for Query', {
//             type: 'error'
//           });
//         } else if (data.component.componentId === 'comp_15318105046662284') {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.save_Failed`), 'Use different Data Sources', {
//             type: 'error'
//           });
//         } else {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.component_properties_saving_failed`), '', {
//             type: 'error'
//           });
//         }
//     }
//   }

//   unUpdatedChanges(data) {
//     if (data.data.componentInstanceId) {
//       const component = this.pipelineInfo.components.find(c => c.componentInstanceId === data.data.componentInstanceId);
//       const compDiff = this.findDifferences(data.data, component);
//       this.compSaveDiff.push(compDiff);
//     } else {
//       this.compSaveDiff.push(data.data);
//     }
//   }

//   findDifferences(data1, data2) {
//     const diffs = {};
//     Object.keys(data1).forEach(key => {
//       if (data2[key] && typeof data1[key] === 'string' && data1[key] != data2[key]) {
//         diffs[key] = { value1: data1[key], value2: data2[key] }
//       }
//     });
//     if (_.isEqual(data1.componentMetaData, data2.componentMetaData)) {
//       diffs['componentMetaData'] = { value1: data1.componentMetaData, value2: data2.componentMetaData }
//     }
//     return diffs;
//   }

//   private clearWorkflow() {
//     sessionStorage.removeItem('com.pipeline');
//     sessionStorage.removeItem('currentPipeline');
//     sessionStorage.removeItem('ui.flowchart');
//     sessionStorage.removeItem('ui.event');
//     sessionStorage.removeItem('currentJob');
//     sessionStorage.removeItem('com.job');
//     sessionStorage.removeItem('currentComponent');
//     sessionStorage.removeItem('currentTask');
//     this.pipelineInfo = undefined;
//     this.selectedComponent = undefined;
//     this.hideProperty = true;
//     this.editorService.clearPipelineComponents();
//   }

//   private resetWorkflowEditor(action?: string) {
//     /** Reset pipeline data and settings */
//     this.clearWorkflow();
//     this.ngFlowchartService.send({ action: 'ng-clear-editor' });
//     this.initializeChartData();
//     if (action && action === 'delete-pipeline') {
//       setTimeout(() => {
//         this.router.navigateByUrl('pipelines');
//       }, 500);
//     }
//   }

//   openDrawer(data) {
//     const dialogRef = this.dialog.open(DrawerWrapper, {
//       data,
//       height: 'calc(100vh - 40px)',
//       width: '90vw',
//       maxWidth: 'none',
//       position: { right: '0', top: '0' },
//       panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
//     })

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.please_reload_the_Page_inorder_to_see_latest_configuration_changes`), '', { type: 'success' });
//       }
//     })
//   }

//   gotoMonitoring() {
//     // this.router.navigateByUrl(`${"/monitoring"}?id=${this.pipelineInfo.pipelineId}`);
//     this.openDrawer(
//       {
//         title: 'Pipeline Monitoring',
//         component: 'monitoring',
//         componentData: {
//           pipelineId: this.pipelineInfo.pipelineId
//         }
//       }
//     )
//   }

//   gotoTestingPage() {
//     this.router.navigateByUrl(`${"/testing"}?id=${this.pipelineInfo.pipelineId}`);
//   }

//   gotoFailurePage() {
//     // this.router.navigateByUrl(`${"/failure"}?id=${this.pipelineInfo.pipelineId}`);
//     this.openDrawer(
//       {
//         title: 'Pipeline Failure Analysis',
//         component: 'failure',
//         componentData: {
//           pipelineId: this.pipelineInfo.pipelineId
//         }
//       }
//     )
//   }

//   private confirmationDialog(data): void {
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: '380px',
//       data: data,
//       disableClose: true
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result.success) {
//         switch (result.action) {
//           case 'delete-pipeline':
//             this.activatePipelineIcon = false;
//             this.exitFullScreen();
//             this.invokePipelineDeletion();
//             break;
//           case 'update-version':
//             this.updateCompoentnVersions();
//             break;
//           case 'activate/deactivate-pipeline':
//             this.activateLoader = true
//             if (this.pipelineInfo.isRunning) {
//               this.activateDeactivatePipeline();
//             } else {
//               this.pipelineService.getPipelineByActiveLogs(this.pipelineInfo.pipelineId).subscribe(
//                 res => {
//                   let logsReturnFlag = false;
//                   if (res && res.hasOwnProperty('success') && res['success']) {
//                     JSON.parse(res.data).forEach(log => {
//                       if (JSON.parse(log.status).phase.toLowerCase() === 'terminating') {
//                         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                           `pipelineAllData.snackBar.please_Try_Again_Later`), 'Pod(s) in terminating state', { type: 'error' });
//                         logsReturnFlag = true;
//                         return false;
//                       }
//                     });
//                   }
//                   if (logsReturnFlag) {
//                     return false;
//                   } else {
//                     this.activateDeactivatePipeline();
//                   }
//                   this.activateLoader = false
//                 }, error => {
//                   this.activateLoader = false
//                   this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//                     `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
//                     type: 'error'
//                   });
//                 })
//             }
//             break;
//           case 'save-metainfo':
//             this.propertyComponentComponent?.saveComponentData();
//             this.hideProperty = true;
//             this.changeSplitArea('Bottom');
//             // if (this.selectedComponent) {
//             //   $('#dp_flowchart').flowchart('selectOperator', this.componentSelected);
//             // }
//             if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
//               setTimeout(() => {
//                 const isNavigate = result.actionType === 'updateNavigate' ? true : false;
//                 this.updatePipeline(isNavigate);
//               }, 500);
//             }
//             break;
//           case 'update&change-status':
//             this.updateActivateLoader = true;
//             this.updatePipeline()
//             break;
//           case 'discard-update-status':
//             this.compSaveDiff = [];
//             this.activateOrDeactivatePipeline();
//             break;
//           case 'discard-metainfo':
//             if (this.componentSelected && this.selectedComponent?.id !== this.componentSelected) {
//               const flowchartObject = $('#dp_flowchart').flowchart('getData');
//               const inputComponents = [];
//               const outputComponents = [];
//               for (const [k1, v1] of Object.entries(flowchartObject.links)) {
//                 if (v1['toOperator'] === this.componentSelected) {
//                   const operatorData = $('#dp_flowchart').flowchart('getOperatorData', v1['fromOperator']).type;
//                   inputComponents.push({
//                     key: v1['fromOperator'],
//                     value: operatorData.name || operatorData.displayName
//                   });
//                 }
//                 if (v1['fromOperator'] === this.componentSelected) {
//                   const operatorData = $('#dp_flowchart').flowchart('getOperatorData', v1['toOperator']).type;
//                   outputComponents.push({
//                     key: v1['toOperator'],
//                     value: operatorData.name || operatorData.displayName
//                   });
//                 }
//               }
//               this.selectedComponent = {
//                 id: this.componentSelected,
//                 title: $('#dp_flowchart').flowchart('getOperatorTitle', this.componentSelected),
//                 data: $('#dp_flowchart').flowchart('getOperatorData', this.componentSelected),
//                 misc: {
//                   inputComponents: inputComponents,
//                   outputComponents: outputComponents
//                 }
//               };
//               // $('#dp_flowchart').flowchart('selectOperator', this.componentSelected);
//             } else {
//               this.hideProperty = true;
//               this.changeSplitArea('Bottom');
//             }
//             if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
//               setTimeout(() => {
//                 const isNavigate = result.actionType === 'updateNavigate' ? true : false;
//                 this.updatePipeline(isNavigate);
//               }, 500);
//             }
//             break;
//           default: { }
//         }

//         if (result.action !== 'delete-orphan-pods' && result.action !== '-' && result.action !== '*'
//           && result.action !== 'activate/deactivate-pipeline' && result.action !== 'update-version' && result.action !== 'save-metainfo' && result.action !== 'discard-metainfo'
//           && result.action !== 'update&change-status' && result.action !== 'discard-update-status') {
//           this.location.go('/editor');
//           this.resetWorkflowEditor(result.action);
//         }
//         if (result.action === 'clear-editor') {
//           this.location.go('/editor');
//         }
//       }
//     });
//   }
//   checkDataChanges(data1, data2) {
//     if (JSON.stringify(data1.componentMetaData) !== JSON.stringify(data2.componentMetaData)) {
//       return true;
//     }
//     if (data1.batchWindow !== data2.batchWindow ||
//       data1.cronExpression !== data2.cronExpression ||
//       data1.isScheduled !== data2.isScheduled ||
//       data1.preConditionCheck !== data2.preConditionCheck ||
//       data1.invocationMethodType !== data2.invocationMethodType) {
//       return true;
//     }
//     return false;
//   }

//   updateEventOrComponent(event) {
//     typeof event === 'object' ? this.onSaveEventProperty(event) : this.updateComponentName(event);
//   }

//   updateComponentName(updatedName) {
//     const workFlowJson = this.editorService.getWorkflowJson();
//     const com_pipeline = (workFlowJson['com.pipeline'] == null || workFlowJson['com.pipeline'] === 'null') ? null :
//       JSON.parse(this.base64Service.decode(workFlowJson['com.pipeline']));

//     if (com_pipeline) {
//       const index = com_pipeline.findIndex(x => x.id === this.selectedComponent.id);
//       if (index !== -1) {
//         com_pipeline[index].data.data.displayName = updatedName;
//         com_pipeline[index].data.uiJson.data.properties.title = updatedName;
//         com_pipeline[index].data.uiJson.data.title = updatedName;
//         com_pipeline[index].data.uiJson.title = updatedName;
//         com_pipeline[index].data.uiJson.data.type.name = updatedName;
//         sessionStorage.setItem('com.pipeline', this.base64Service.encode(JSON.stringify(com_pipeline)));
//         this.editorService.updateComponentName(this.selectedComponent.id, updatedName);
//       }
//     }

//     const ui_flowchart = JSON.parse(workFlowJson['ui.flowchart']);
//     const currentPipeline = JSON.parse(workFlowJson['currentPipeline']);
//     ui_flowchart.operators[this.selectedComponent.id].properties.title = updatedName;
//     ui_flowchart.operators[this.selectedComponent.id].type.name = updatedName;
//     const compInd = currentPipeline.components.findIndex(x => x.UiId === this.selectedComponent.id);
//     if (compInd !== -1) {
//       currentPipeline.components[compInd].displayName = updatedName;
//     }
//     sessionStorage.setItem('currentPipeline', JSON.stringify(currentPipeline));
//     sessionStorage.setItem('ui.flowchart', JSON.stringify(ui_flowchart));
//     this.selectedComponent.title = updatedName;
//     this.selectedComponent.data.title = updatedName;
//     this.selectedComponent.data.properties.title = updatedName;
//     this.selectedComponent.data.type.name = updatedName;
//     this.ngFlowchartComponent.renameSelectedComponent(updatedName);
//   }

//   updatePipelineName(type) {
//     const dialogRef = this.dialog.open(CreatePipelineComponent, {
//       width: '600px',
//       data: {
//         mode: type,
//         pipeline: this.pipelineInfo
//       },
//       disableClose: true,
//       panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
//       position: { right: '0%', top: '0' },
//       minWidth: '33rem',
//       height: 'calc(100vh - 40px)'
//     });
//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.pipelineName = result.pipelineName;
//         const body: IPipeline = {
//           pipelineId: this.pipelineInfo.pipelineId,
//           pipelineDefinition: {
//             name: result.pipelineName,
//             desc: result.pipelineDescription,
//           },
//           enableLogs: result.enableLogs,
//           logDestinationType: result.logDestinationType,
//           logType: result.logType,
//           resourceLimit: result.pipelineResourceLimit,
//           components: this.pipelineInfo.components || [],
//           createdFrom: 1
//         };
//         this.pipelineService.updatePipeline(body).subscribe(result => {
//           if (result.success) {
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.pipeline_update_successfully`), '', { type: 'success' });
//             this.getPipelineById(this.pipelineInfo.pipelineId);
//           } else {
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.pipeline_update_falied`), 'Please try again!', { type: 'error' });
//           }
//         })
//       }
//     });
//   }

//   copyDataToService(ids) {
//     this.editorService.duplicateData(ids);
//     this.savePipelineFlag = false;
//     const components = this.editorService.getAllComponentMetadata();
//     if (components) {
//       for (let i = 0; i < components.length; i++) {
//         const comp = components[i];
//         if (this.pipelineInfo.isRunning) {
//           if (comp.invocationMethodType === 'batch') {
//             const compIdx = this.pipelineInfo.components.findIndex(c => c.UiId === comp.UiId)
//             comp.action = compIdx > -1 ? this.pipelineInfo.components[compIdx].action : 'stop'
//           } else {
//             comp.action = 'start'
//           }
//         }
//       };
//     }
//     const body: IPipeline = {
//       pipelineId: this.pipelineInfo.pipelineId,
//       pipelineDefinition: {
//         name: this.pipelineInfo.pipelineDefinition.name,
//         desc: this.pipelineInfo.pipelineDefinition.desc,
//       },
//       enableLogs: this.pipelineInfo.enableLogs,
//       logDestinationType: this.pipelineInfo.logDestinationType,
//       logType: this.pipelineInfo.logType,
//       resourceLimit: this.pipelineInfo.resourceLimit || 'medium',
//       components: components || [],
//       createdFrom: 1
//     };
//     this.activatePipelineIcon = true;
//     if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
//       this.editorService.saveComponentsToStorage()
//       if (!sessionStorage.getItem('com.pipeline') || sessionStorage.getItem('com.pipeline') === 'null' || sessionStorage.getItem('com.pipeline') === '{}') {
//         this.copyUpdatePipeline(body, ids);
//       }
//     } else {
//       this.copyUpdatePipeline(body, ids);
//     }
//   }

//   copyUpdatePipeline(body, ids) {
//     if (body) {
//       this.updateLoader = true;
//       this.pipelineService.updatePipeline(body).subscribe(result => {
//         if (result.success) {
//             if (configResult && configResult.success) {
//               let componentConfig = configResult.data;
//               componentConfig.uiId = ids.childId;
//               componentConfig.pipelineId = this.pipelineInfo.pipelineId;
//               componentConfig.componentInstId = result.data.components.find(cp => cp.UiId === ids.childId).componentInstanceId;
//               this.componentConfigurationService.updateComponentConfig(componentConfig).subscribe(updateConfigResult => {
//                 if (updateConfigResult && updateConfigResult.data) {
//                   setTimeout(() => {
//                     this.snackBarService.open(updateConfigResult.data, '', { type: 'success' });
//                     if (sessionStorage.getItem('com.pipeline') && sessionStorage.getItem('com.pipeline') !== 'null' && sessionStorage.getItem('com.pipeline') !== '{}') {
//                       this.processPipelineSaveResult(result);
//                       this.componentConfigurationService.setDPComponentConfig(this.pipelineInfo.pipelineId);
//                       this.updateLoader = false;
//                     }
//                   }, 2000);
//                 }
//               }, err => {
//                 this.updateLoader = false;
//               });
//             } else {
//               this.updateLoader = false;
//             }
//           }, error => {
//             this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//               `pipelineAllData.snackBar.save_Update_Pipeline_for_Configuration`), '', { type: 'error' });
//             this.updateLoader = false;
//           });
//         } else {
//           this.updateLoader = false
//           this.snackBarService.open(result.errorMessage, '', { type: 'error' });
//         }
//       })
//     }
//   }

//   saveCopiedCompDataToLocalStorage(id) {
//     this.editorService.saveDataToLocalStorage(id);
//   }

//   checkConnection(event) {
//     if (this.checkConnectionService) {
//       this.workflowService.getEventStatus(event.fromOperator.eventName)
//         .subscribe(result => {
//           if (this.flowChartLoad) {
//             this.sharedEventRecord[event.fromOperator.eventName] = (this.sharedEventRecord &&
//               this.sharedEventRecord[event.fromOperator.eventName]) ? this.sharedEventRecord[event.fromOperator.eventName] + 1 : 1;
//           }
//           else {
//             this.sharedEventRecord[event.fromOperator.eventName] = (this.sharedEventRecord
//               && this.sharedEventRecord[event.fromOperator.eventName]) ? this.sharedEventRecord[event.fromOperator.eventName] + 1 : 1;
//           }
//         })
//     }
//   }

//   exitFullScreen() {
//     if (document.fullscreen && document['exitFullscreen']) {
//       document['exitFullscreen']();
//     } else if (document['mozCancelFullScreen']) { /* Firefox */
//       document['mozCancelFullScreen']();
//     } else if (document['webkitExitFullscreen']) { /* Chrome, Safari and Opera */
//       document['webkitExitFullscreen']();
//     } else if (document['msExitFullscreen']) { /* IE/Edge */
//       document['msExitFullscreen']();
//     }
//     this.fullScreenFlag = false;
//   }

//   viewFullScreen() {
//     const elem = document.body;
//     if (elem['requestFullscreen']) {
//       elem['requestFullscreen']();
//     } else if (elem['mozRequestFullScreen']) { /* Firefox */
//       elem['mozRequestFullScreen']();
//     } else if (elem['webkitRequestFullscreen']) { /* Chrome, Safari and Opera */
//       elem['webkitRequestFullscreen']();
//     } else if (elem['msRequestFullscreen']) { /* IE/Edge */
//       elem['msRequestFullscreen']();
//     }
//     this.fullScreenFlag = true;
//   }

//   formatFlowchart() {
//     this.ngFlowchartComponent.formatFlowChart();
//     const container = document.getElementById('dp-editor-container');
//     if (container) {
//       container.scrollTop = 0;
//       // container.scrollRight = 0;
//     }
//   }

//   checkForLinkUpdate(component) {
//     if (component && component?.dropedComp && component?.dropedComp?.type?.type === 'Event' && this.eventPanelComponent) {
//       this.eventPanelComponent?.setComponentMeta(component?.dropedComp?.type);
//     }
//     this.previousDeletedComponentId = component.operatorid ? component.operatorid : '';
//     this.savePipelineFlag = false;
//     this.changeSplitArea('Bottom');
//   }

//   pipelineHistorys(event) {
//     const dialogConfiguration = {
//       title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.component_Alert_History`) ,
//       component: event.component,
//       users: this.users,
//       pipelineId: this.pipelineInfo.pipelineId,
//     };
//     this.dialog.open(AlertHistoryComponent, {
//       data: dialogConfiguration,
//       panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
//       position: { right: '0%', top: '0' },
//       minWidth: '33rem',
//       height: 'calc(100vh - 40px)'
//     });
//   }

//   addEventForComponent(event) {
//     if (event && event.data.isFailover) {
//       this.changeSplitArea('Bottom');
//       const comPipeline = this.editorService.getPipelineComponents();
//       const comp = comPipeline.find(c => c.id === event.componentId);
//       if (comp && comp.data) {
//         comp.data.data.onFailure = event.data.eventName;
//         this.editorService.objectBrowserData(comp);
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.failover_event_added_for`) + ` ${comp.data.data.displayName}`, '', { type: 'success' });
//       }
//     }
//     if (event && this.eventPanelComponent) {
//       this.eventPanelComponent.getEventList();
//     }
//   }

//   pipelineComponentHistory() {
//     const dialogConfiguration = {
//       title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.pipeline_Failure_Alert_History`) ,
//       users: this.users,
//       pipelineId: this.pipelineInfo.pipelineId,
//     };
//     this.dialog.open(AlertHistoryComponent, {
//       data: dialogConfiguration,
//       panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
//       position: { right: '0%', top: '0' },
//       minWidth: '750px',
//       height: 'calc(100vh - 40px)'
//     });
//   }

//   showPipelineOverview() {
//     this.overviewLoader = true;
//     const $flowchart = $('#dp_flowchart');
//     const flowchart = $flowchart.flowchart('getData');
//     const element: HTMLElement = document.querySelector('#dp_flowchart')

//     const tops = []
//     const lefts = []
//     for (const key in flowchart.operators) {
//       if (flowchart.operators.hasOwnProperty(key)) {
//         const operator = flowchart.operators[key];
//         tops.push(operator.top);
//         lefts.push(operator.left);
//       }
//     }

//     const endTop = tops.length ? Math.max(...tops) : 0;
//     const startTop = tops.length ? Math.min(...tops) : 0;
//     const endLeft = lefts.length ? Math.max(...lefts) : 0;
//     const startLeft = lefts.length ? Math.min(...lefts) : 0;
//     let imgWidth = 0
//     let imgHeight = 0

//     html2canvas(element, { width: endLeft + 100, height: endTop + 100 }).then(canvas => {

//       const resizedCanvas = document.createElement('canvas');
//       const ctx = resizedCanvas.getContext('2d');
//       resizedCanvas.width = endLeft + 100;
//       resizedCanvas.height = endTop + 100;
//       ctx.drawImage(canvas, 0, 0, endLeft + 100, endTop + 100)

//       ctx.getImageData(0, 0, resizedCanvas.width, resizedCanvas.height);
//       const image = new Image();
//       image.src = resizedCanvas.toDataURL();
//       image.onload = function () {
//         imgWidth = image.naturalWidth
//         imgHeight = image.naturalHeight
//       };

//       const captureImg = resizedCanvas.toDataURL();
//       setTimeout(() => {
//         this.dialog.open(PipelineOverviewComponent, {
//           data: {
//             pipelineId: this.pipelineInfo.pipelineId,
//             image: captureImg,
//             imageProp: { leftMargin: `- ${((startLeft + 100) / imgWidth) * 100}px`, topMargin: ` - ${(startTop / imgHeight) * 100} px` }
//           },
//           height: 'calc(100vh - 40px)',
//           width: "85vw",
//           position: { right: '0%', top: '0' },
//           panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
//         })
//         this.overviewLoader = false;
//       }, 200);
//     });
//   }

//   mouseEnter() {
//     if (this.timedOutCloser) {
//       clearTimeout(this.timedOutCloser);
//     }
//     this.menuTrigger.openMenu();
//   }

//   mouseLeave() {
//     this.timedOutCloser = setTimeout(() => {
//       this.menuTrigger.closeMenu();
//     }, 50);
//   }

//   mouseEnterMenu() {
//     if (this.timedOutCloser) {
//       clearTimeout(this.timedOutCloser);
//     }
//   }

//   getPipelineVersion(pipelineId) {
//     this.newVersions = [];
//     this.pipelineService.getPipelineVersion(pipelineId).subscribe(result => {
//       if (result.success && result.data) {
//         const isVersions = result.data.filter(v => v.isNewerVersionAvailable);
//         this.newVersions = isVersions;
//       }
//     })
//   }

//   updateAllTags() {
//     const dialogConfiguration = {
//       title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
//       content: this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.dialogConfig.do_you_want_to_update_components_version`
//       ),
//       action: 'update-version',
//       reset: 'discard-metainfo',
//       showClose: false
//     };
//     this.confirmationDialog(dialogConfiguration);
//   }

//   updateCompoentnVersions() {
//     if (this.newVersions.length) {
//       this.pipelineService.updateAllTags(this.pipelineInfo.pipelineId).subscribe(result => {
//         if (result.success) {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.component_Version_Updated_Successfully`), '', { type: 'success' });
//           this.getPipelineVersion(this.pipelineInfo.pipelineId)
//           this.loadWorkflowByPipelineId(this.pipelineInfo.pipelineId);
//         } else {
//           this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//             `pipelineAllData.snackBar.unable_to_update_version`), 'Try Again!', { type: 'error' });
//         }
//       }, err => {
//         this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//           `pipelineAllData.snackBar.unable_to_update_version`), 'Try Again!', { type: 'error' });
//       })
//     } else {
//       this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
//         `pipelineAllData.snackBar.all_components_are_up_to_date_no_updates_available`), '', { type: 'success' });
//     }
//   }

//   openConfiguration() {
//     this.openDrawer({
//       title: this.TranslatePipeService.BDBtranslateService('pipelineAllData.EditorComponent.pipeline_Component_Configuration') ,
//       component: 'configuration',
//       componentData: {
//         pipelineId: this.pipelineInfo.pipelineId
//       }
//     })
//   }

//   pushPullPipeline() {
//     const dialogConfiguration = {
//       type: 'Pipeline',
//       data: this.pipelineInfo
//     };
//     const dialogRef = this.dialog.open(VcsPushPullComponent, {
//       data: dialogConfiguration,
//       panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
//       position: { right: '0%', top: '0' },
//       minWidth: '33rem',
//       width: '45%',
//       height: 'calc(100vh - 40px)'
//     });
//     dialogRef.afterClosed().subscribe(result => {
//       if (result && result.pull && result.pull.success) {
//         this.checkAndloadPipeline();
//       }
//     })
//   }

//   toggleOptions() {
//     this.buttonsToggle = this.buttonsToggle === 'closed' ? 'open' : 'closed';
//     setTimeout(() => {
//       this.optionTogglerActive = !this.optionTogglerActive;
//     }, 150);
//   }

// }