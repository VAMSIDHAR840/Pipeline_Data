import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, forkJoin, Subject } from 'rxjs';
import { HelperService } from '../../../core/helper/helper.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { IJob } from '../../model/job';
import { IChartModel } from '../../ng-flowchart/model/flow-data';
import { JobWorkflowService } from '../../service/job-workflow.service';
import { JobsService } from '../../service/jobs.service';
import { FlowChartComponent } from './flow-chart/flow-chart.component';
import { FlowChartService } from './flow-chart/flow-chart.service';
import { JobEditorService } from './job-editor.service';
import { IJobTask, ITask } from './model/task.model';
import { Location } from '@angular/common';
import { Base64Service } from '../../../shared/service/base64.service';
import { TaskMetaGeneratorService } from './task-meta-generator/task-meta-generator.service';
import { ConfirmDialogComponent } from '../workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
let WebSocketinit: any = null;
declare let $;
import * as _ from "lodash";
import { IEventProperty } from './model/event.model';
import { JobPropertyComponentComponent } from './job-property-component/job-property-component.component';
import { IFormData } from './model/property.model';
import { CreateJobDialogComponent } from './create-job-dialog/create-job-dialog.component';
import { NotifyService } from '../workflow-editor/service/notify.service';
import { DrawerWrapper } from '../../../shared/dialogs/drawer-wrapper/drawer-wrapper.component';
import { LtoRDrawerAnimation, RtoLDrawerAnimation, jobBtnExpantion } from '../../../shared/animations/panel-slide';
import { JobLogPanelComponent } from './job-log-panel/job-log-panel.component';
import { JobAdvanceLogComponent } from './job-advance-log/job-advance-log.component';
import { VcsPushPullComponent } from '../../../shared/components/vcs-push-pull/vcs-push-pull.component';
import { MatMenuTrigger } from '@angular/material/menu';
import { RecentVisitedService } from '../../service/recent-visited.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
import { Store } from '@ngrx/store';
import { AppState } from '../../jobs/NgRx/app.state';
import { originalMessage } from '../../jobs/NgRx/chat-message/message.action';
// interface Task {
//   taskId: string;
//   UiId: string;
//   taskInstanceId: string;
//   taskName: string;
//   action: string;
//   nextTasks: string[];
//   prevTasks: string[];
//   taskMetaData: any;
//   taskDesc: string;
//   group: string;
//   dockerConfig: any;
//   changeFlag: boolean;
// }

// interface Job {
//   parentJobId: string;
//   jobId: string;
//   jobsBaseInfoId: string;
//   jobName: string;
//   isActive: boolean;
//   isRunning: boolean;
//   tasks: Task[];
//   dockerConfig: any;
//   executionDetails: { };
// }
@Component({
  selector: 'app-job-editor',
  templateUrl: './job-editor.component.html',
  styleUrls: ['./job-editor.component.css'],
  animations: [
    LtoRDrawerAnimation, RtoLDrawerAnimation, jobBtnExpantion
  ],
})
export class JobEditorComponent implements OnInit {
  @ViewChild(FlowChartComponent, { static: false }) ngFlowchartInstance: FlowChartComponent;
  @ViewChild(JobPropertyComponentComponent, { static: false }) propertyComponentComponent: JobPropertyComponentComponent;
  @ViewChild(JobLogPanelComponent, { static: false }) jobLogPanelComponent: JobLogPanelComponent;
  @ViewChild(JobAdvanceLogComponent, { static: false }) jobAdvanceLogComponent: JobAdvanceLogComponent;
  taskPanelOpen: boolean = true;
  taskPanel: 'open' | 'closed' = 'open';
  taskPanelStyle = {
    height: 'calc(100% - 4rem)', width: '18rem', "margin-left": '5px'
  };
  rightPanel: 'open' | 'closed' = 'closed';
  rightPanelStyle = {
    height: 'calc(100% - 4rem)', width: '22.8rem', right: '0px', display: 'none', zIndex: 2
  };
  showOpenTaskPanel: boolean = false;
  propPanelStyle: { [key: string]: string } = {};
  buttonsToggle: 'open' | 'closed' = 'closed';
  optionTogglerActive: boolean = false;
  opened: boolean = false;
  sharedEventRecord: any = {};
  flowChartLoad: boolean = true;
  previousDeletedComponentId: string;
  editorHeight: string;
  jobVersion: any;
  @ViewChild(MatMenuTrigger) menuTrigger: MatMenuTrigger;
  timedOutCloser: any;
  flowchartData: IChartModel;
  finderPanel: boolean = false;
  openLogsPanel: boolean = false;
  jobPanel: boolean = false;
  chatPanel: boolean = false;
  updateSharedEventRecord: boolean = false;
  saveJobFlag: boolean = false;
  selectedEvent: IEventProperty;
  hideProperty: boolean = true;
  componentSelected: string;
  opSelected: boolean;
  autoConnectComponent: boolean = true;
  systemTasks = [];
  originalSystemTasks: string;
  logsLoading: boolean = false;
  logLoading: boolean = false;
  jobInfo: IJob;
  compSaveDiff: any[] = [];
  sidePanelWidth: string;
  activateJobIcon: boolean = false;
  updateActivateLoader: boolean = false;
  fullScreenFlag: boolean = false;
  isJobRunning: boolean = false;
  isEditName: boolean = false;
  jobName: string = '';
  selectedTask: any;
  selectedDynamicTask: any
  componentOperator: boolean = false;
  showArea2: boolean = false;
  loaderSpinner: boolean = false;
  overlayLoaderHideContent: boolean = true;
  jobIntervalTimer: any;
  logTabIndex = 0;
  ruleInfo = {
    isEnabled: true,
    rules: {
      rule: {
        'Readers:Writers': true,
        'Readers:Transformations': true,
        'Transformations:Transformations': true,
        'Transformations:Writers': true,
        'Writers:Writers': false,
        'Readers:Readers': false,
        'Writers:Readers': false,
        // 'Python Task:Python Task': true,
      }
    }
  };
  possibleZooms = [0.5, 0.75, 1, 2, 3];
  currentZoom = 2;
  screenSize = 'Bottom';
  boxWidth18 = 18;
  boxWidth25 = 25.8;
  isUnsavedData = true;
  checkConnectionService = true;
  searchTask = new UntypedFormControl();
  searchOptions: string[] = [];
  allOptions: string[] = [];
  public keyUp = new Subject<string>();
  searchInput: string = '';
  urlNavigate: string = '';
  socketCall: boolean = false;
  navigatorLan: string = ""
  sidebarValue: string = "false"
  expandChatwindow: boolean = false
  handlePanel: boolean = false

  @HostListener('window:beforeunload', ['$event'])
  doBeforeUnload($event) {
    if (this.isUnsavedData) {
      $event.returnValue = 'Please save your job before!';
      this.isUnsavedData = false;
    }
  }

  @HostListener('window:focus', ['$event'])
  onFocus(event: any): void {
    this.checkJobCurrentInfo();
  }

  @HostListener("window:scroll", ['$event'])
  scrollHandler(event) {
    if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
    } else {
      const menu = document.querySelector('.menu');
      if (menu) {
        menu['style'].display = 'none';
        const editorMenu = document.querySelector('.editorMenu');
        editorMenu['style'].display = 'none';
      }
    }
  }

  constructor(
    private snackBarService: SnackBarService,
    public dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private notifyService: NotifyService,
    private editorService: JobEditorService,
    private metaGeneratorService: TaskMetaGeneratorService,
    private jobService: JobsService,
    private ngFlowchartService: FlowChartService,
    private workflowService: JobWorkflowService,
    private location: Location,
    private helperService: HelperService,
    private base64Service: Base64Service,
    private recentVisitedService: RecentVisitedService,
    private TranslatePipeService: TranslatePipeService,
    private store: Store<AppState>
  ) {
    let height = window.screen.height;
    height -= 231;
    this.editorHeight = height + 'px';
    this.sidePanelWidth = 280 + 'px';
    const subscription = this.keyUp
      .pipe(debounceTime(10))
      .subscribe(ev => {
        if (ev['target']['value'] === '') {
          this.systemTasks = JSON.parse(this.originalSystemTasks);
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

  disableSaveButton() {
    if (!sessionStorage.getItem('com.job') || sessionStorage.getItem('com.job') === 'null' || sessionStorage.getItem('com.job') === 'W10=')
      return true
    else
      return false
  }

  receiveScreen(event) {
    // this.splitpropertypanel('Bottom')
    if (event) {
      this.rightPanelStyle.width = '70rem'
      this.rightPanelStyle.zIndex = 9
    } else {
      this.rightPanelStyle.width = '22.8rem'
    }
  }

  private groupTasks(data: Array<ITask> = []) {
    if (data.length > 0) {
      const systemTasks = this.helperService.getGroupedData(data, 'group');
      this.editorService.setTaskData({
        'system': systemTasks,
      });
      this.systemTasks = [];
      const tasks = Object.entries(systemTasks)
      const fromIndex = tasks.findIndex(t => t[0] === 'Transformations')
      const element = tasks.splice(fromIndex, 1)[0];
      tasks.splice(1, 0, element);
      for (const [key, value] of tasks) {
        if (key) {
          this.systemTasks.push({
            'title': key,
            'data': value,
            'state': 'inactive'
          });
          let alltasks: any = value;
          alltasks.forEach(v => this.searchOptions.push(v.name));
        }
        // // if (this.jobInfo?.isMultipleTaskEnable) {
        //   if (key) {
        //     this.systemTasks.push({
        //       'title': key,
        //       'data': value,
        //       'state': 'inactive'
        //     });
        //     let alltasks: any = value;
        //     alltasks.forEach(v => this.searchOptions.push(v.name));
        //   }
        // } else {
        //   if (key === 'Writers' || key === 'Transformations' || key === 'Readers') {
        //     this.systemTasks.push({
        //       'title': key,
        //       'data': value,
        //       'state': 'inactive'
        //     });
        //     let alltasks: any = value;
        //     alltasks.forEach(v => this.searchOptions.push(v.name));
        //   }
        // }
      }
      this.allOptions = this.searchOptions;
      this.originalSystemTasks = JSON.stringify(this.systemTasks);
    }
    if (!this.jobInfo?.tasks?.length && this.jobInfo?.jobsBaseInfoId === 'jobBaseInfo_16717008130934126') {
      this.toggleJobPanel()
    }
  }

  formatJobFlowchart() {
    this.ngFlowchartInstance.formatJobFlowChart();
    const container = document.getElementById('dp-editor-container');
    if (container) {
      container.scrollTop = 0;
      container.scrollLeft = 0;
    }
  }

  applyFilter(event) {
    if (event === '') {
      this.systemTasks = JSON.parse(this.originalSystemTasks);
    }
    this.searchOptions = this.allOptions;
    this.searchInput = event;
    this.searchOptions = this.searchOptions.reduce((p, d) => {
      if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
        p.push(d);
      }
      return p;
    }, []);
    if (event !== '')
      this.findTask(this.searchOptions)
  }

  // findTask(event) {
  // const taskName = Array.isArray(event) ? event : [event];
  //   this.systemTasks = JSON.parse(this.originalSystemTasks);
  //   this.systemTasks = this.systemTasks.reduce((list, sc) => {
  //     sc.data = sc.data.filter(cp => taskName.includes(cp.name));
  //     if (sc.data.length > 0) {
  //       sc.state = 'active';
  //       list.push(sc);
  //     }
  //     return list;
  //   }, []);
  // }

  findTask(event) {
    const taskName = event?.option?.value;
    this.systemTasks = JSON.parse(this.originalSystemTasks);
    this.systemTasks = this.systemTasks.reduce((list, sc) => {
      sc.data = sc.data.reduce((inList, cp) => {
        if (cp.name === taskName) {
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

  getJobToTriggerName(jobId) {
    return this.jobService.getJobNameFromId(jobId);
  }

  private getAllTasks() {
    this.editorService.getAllTasks().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.editorService.setAllJobTasks(result.data);
          this.groupTasks(result.data);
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

  private checkJobCurrentInfo() {
    let currentJob = sessionStorage.getItem('currentJob');
    if (currentJob && currentJob != null) {
      currentJob = JSON.parse(currentJob);
      if (this.ngFlowchartInstance) {
        this.ngFlowchartInstance.setPipelineId(currentJob['jobId']);
      }
      this.getJobById(currentJob['jobId']);
    }
  }

  refreshLogs() {
    setTimeout(() => {
      if (this.jobInfo && this.jobInfo.jobId) {
        this.jobLogPanelComponent.getLogsByJobId(this.jobInfo.jobId)
        this.jobAdvanceLogComponent.getActiveLogsByJobId(this.jobInfo.jobId)
      }
    }, 500);
  }

  private getJobById(id: string, isOpened: boolean = false) {
    if (id) {
      this.jobService.getJobById(id).subscribe(
        res => {
          if (res && res.hasOwnProperty('success') && res['success']) {
            this.jobInfo = res.data;
            if (isOpened) {
              const recentData = { id: this.jobInfo.jobId, name: this.jobInfo.jobDefinition.name }
              this.recentVisitedService.setRecentVisited(recentData).subscribe(result => { })
            }
            if (this.jobInfo.tasks.length > 0) {
              this.activateJobIcon = true;
            } else {
              this.activateJobIcon = false;
            }
            if (this.jobInfo.jobsBaseInfoId !== 'jobBaseInfo_16717008130934126') {
              this.taskPanelOpen = false;
              this.taskPanel = 'closed';
            }
            this.setJobTitle(this.jobInfo);
            sessionStorage.setItem('currentJob', JSON.stringify(this.jobInfo));
          } else {
            this.snackBarService.open(res.message, '', { type: 'error' });
            this.resetWorkflowEditor('delete-job');
          }
        },
        error => {
        }
      );
    }
  }

  private initializeChartData() {
    this.flowchartData = {
      operators: {},
      operatorTypes: {},
      links: {}
    };
  }

  private setJobTitle(data: any) {
    this.jobName = data?.jobDefinition?.name;
    this.isJobRunning = data?.isRunning;
  }

  editJob(type) {
    const dialogRef = this.dialog.open(CreateJobDialogComponent, {
      width: '90vw',
      data: { job: this.jobInfo.jobId, mode: type },
      disableClose: true,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: 'none',
      height: 'calc(100vh - 40px)'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result.edit) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.job_update_success`), '', {
          type: 'success'
        });
        this.getJobById(this.jobInfo.jobId);
      }
    })
  }

  private setJobInfo() {
    this.jobInfo = JSON.parse(sessionStorage.getItem('currentJob'));
    this.setJobTitle(this.jobInfo);
  }

  private loadWorkflowByJobId(id) {
    this.loaderSpinner = true;
    this.socketCall = true;
    this.workflowService.getJobWorkflowById(id)
      .subscribe(response => {
        if (response && response.success) {
          if (response.data.workFlowJson.hasOwnProperty('ui.flowchart')) {
            this.flowchartData = JSON.parse(response.data.workFlowJson['ui.flowchart']);
            // let sub = this.uiworkflowDetailsService.getData().subscribe((res)=>{
            //   this.flowchartData  = res ? res : JSON.parse(response.data.workFlowJson['ui.flowchart'])
            // })
            // this.flowchartData = this.aiFlowchartData.processed_text.workFlowJson['ui.flowchart']
            this.editorService.setWorkflowJson(response.data.workFlowJson);
            this.jobService.getJobById(id).subscribe(res => {
              if (res && res.hasOwnProperty('success') && res['success']) {
                this.jobInfo = res.data;
                this.setJobInfo();
                this.getJobVersion();
                this.ngFlowchartInstance.setFlowchartData(this.flowchartData, this.jobInfo.jobId);
                this.opened = this.jobInfo.jobsBaseInfoId !== 'jobBaseInfo_16782812567607773' ? true : false;
                this.optionTogglerActive = this.jobInfo.jobsBaseInfoId !== 'jobBaseInfo_16717008130934126' ? true : false;
                this.WebsocketConnectORreConnect(id);
                if (Object.keys(this.flowchartData.operators).length > 0) {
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
                  if (this.flowchartData.operators) {
                    const taskCombIds = Object.keys(this.flowchartData.operators) || [];
                    taskCombIds.forEach(combId => {
                      const comp = this.editorService.getTaskDataById(combId);
                      if (comp.success) {
                        const operatorColor = {
                          value: 'batch',
                          compId: combId
                        };
                        this.changeOperatorColor(operatorColor)
                      }
                    })
                  }
                  setTimeout(() => {
                    this.loaderSpinner = false;
                  }, 150);
                } else {
                  this.loaderSpinner = false;
                }
              } else {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.job_is_not_found`), 'Try Again!', {
                  type: 'error'
                });
                setTimeout(() => {
                  this.router.navigateByUrl('jobs');
                }, 1500);
              }
            },
              error => {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.unable_to_get_job_service`), 'Try Again!', {
                  type: 'error'
                });
                setTimeout(() => {
                  this.router.navigateByUrl('jobs');
                }, 1500);
              }
            );
            setTimeout(() => {
              this.flowChartLoad = false;
            }, 5000);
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

  private checkAndloadJob() {
    this.route.queryParams
      .subscribe(params => {
        if (params && params.hasOwnProperty('id') && params.id.trim() !== '') {
          this.clearWorkflow();
          this.loadWorkflowByJobId(params.id);
          this.getJobById(params.id, true);
        } else {
          this.router.navigateByUrl('/jobs');
        }
      });
  }
  ngOnInit() {
    this.sidebarValue = sessionStorage.getItem('sidebar')
    this.navigatorLan = navigator.language
    this.initializeChartData();
    this.checkAndloadJob();
    this.getAllTasks();
  }

  ngOnDestroy() {
    this.snackBarService.close();
    this.dialog.closeAll();
    this.socketCall = false;
    this.WebsocketConnectORreConnect();
    this.clearWorkflow();
  }

  WebsocketConnectORreConnect(id?): void {
    if (this.socketCall) {
      WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
      this.websocketcall((this.jobInfo ? this.jobInfo.jobId : id));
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
        WebSocketinit.onopen = function (event) {
          const handleSend = () => {
            if (WebSocketinit.readyState === WebSocket.OPEN) {
              WebSocketinit.send(JSON.stringify(StatusSocketCfg));
            } else {
              setTimeout(() => { handleSend() }, 1000)
            }
          };
          handleSend();
        };

        WebSocketinit.onmessage = (async (event) => {
          let datas = JSON.parse(event.data);
          if (datas.key.includes('_status')) {
            switch (datas.message) {
              case 'start':
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.job_activated`), "", { type: 'success' });
                this.jobInfo.isRunning = true;
                break;
              case 'stop':
                this.store.dispatch(originalMessage({ message: 'Job run successfully' }));
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.job_run_completed`), "", { type: 'success' });
                this.jobInfo.isRunning = false;
                this.jobInfo.isPreviewModeEnabled = false;
                break;
              case 'failed':
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.job_running_failed`), "", { type: 'warning' });
                this.jobInfo.isRunning = false;
                this.jobInfo.isPreviewModeEnabled = false;
                break;
            }
          }
        });

        WebSocketinit.onclose = (async (evt) => {
          this.WebsocketConnectORreConnect();
        });
      }
    } catch (err) {
    }
  }

  getJobVersion() {
    this.jobService.getJobVersion(this.jobInfo).subscribe(result => {
      if (result.success) {
        this.jobVersion = result.data;
      }
    }, err => {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.job_version_not_found`), '', {
        type: 'error'
      });
    })
  }

  onUnselectComponent(event) {
    // this.openLogsPanel = false;
    if ((event.action === 'operator-deselected' && this.selectedTask && !this.selectedTask.data.type.hasOwnProperty('isLink'))
      || (event.action === 'link-deselected' && this.selectedTask &&
        !this.selectedTask.data.type.hasOwnProperty('taskId'))) {
    } else {
      this.hideProperty = false;
    }
    if (this.selectedTask) {
      const hidePropertyPanel = this.checkSaveChanges()
      if (hidePropertyPanel) {
        this.changeSplitArea('Bottom');
      }
      this.componentSelected = undefined;
      // const comp = this.editorService.getTaskDataById(this.selectedTask.id);
      // if (comp['success']) {
      //   const tempdata = sessionStorage.getItem('com.job') || '';
      //   if (tempdata && tempdata !== 'null') {
      //     const dupData = JSON.parse(this.base64Service.decode(tempdata));
      //     let hidePropertyPanel = this.checkForSaveOldTasks(dupData);
      //     if (hidePropertyPanel) {
      //       this.changeSplitArea('Bottom');
      //     }
      //     this.componentSelected = undefined;
      //   }
      // }
    }
  }

  onDeleteLink(event) {
    this.openLogsPanel = false;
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

  clearEntireFlow(): void {
    const $flowchart = $('#job_flowchart');
    const emptyData = { operators: {}, links: {}, operatorTypes: {} };
    $flowchart.flowchart('setData', emptyData);
    this.editorService.clearJobTasks();
    this.selectedTask = undefined;
    this.hideProperty = true;
    this.saveJobFlag = false;
    this.changeSplitArea('Bottom');
    sessionStorage.setItem('ui.flowchart', JSON.stringify(emptyData));
    sessionStorage.removeItem('com.job');
  }

  onComponentSelect(component) {
    this.componentSelected = component.id;
    let hideSaveDialog = true;
    if (this.selectedTask) {
      hideSaveDialog = this.checkSaveChanges();
      if (!hideSaveDialog) {
        component.onReturn(false);
      }
      // const comp = this.editorService.getTaskDataById(this.selectedTask.id);
      // if (comp.success) {
      //   const tempdata = sessionStorage.getItem('com.job') || '';
      //   if (tempdata && tempdata !== 'null') {
      //     let dupData = JSON.parse(this.base64Service.decode(tempdata));
      //     hideSaveDialog = this.checkForSaveOldTasks(dupData);
      //     if (hideSaveDialog) {
      //       this.selectedTask = component;
      //       if (dupData) {
      //         dupData = dupData.find(tmp => tmp.id === this.selectedTask.id);
      //         if (dupData) {
      //           this.selectedTask['data']['type']['taskInstanceId'] = dupData.data.data.taskInstanceId;
      //         }
      //       } else {
      //         this.selectedTask['data']['changeFlag'] = true;
      //       }
      //     } else {
      //       component.onReturn(false);
      //     }
      //   }
      // } else {
      //   hideSaveDialog = this.checkForSaveNewTasks()
      // }
    }
    if (hideSaveDialog) {
      this.selectedTask = component;
      // this.rightPanel = 'closed'
      // this.rightPanelStyle.right = '15px';
      // this.rightPanelStyle.display = 'none';
      this.saveJobFlag = false;
      this.notifyService.notifyElement(component);
      this.hideProperty = false;
      this.changeSplitArea('Bottom');
      setTimeout(() => {
        this.changeSplitArea('Center');
      }, 500);
      // this.openLogsPanel = false;
      // this.jobPanel = false
      // this.chatPanel = false
      if (component.hasOwnProperty('onReturn')) {
        component.onReturn(true);
      }
    }
  }

  findDifferences(obj1, obj2) {
    let differences;
    for (const key in obj1) {
      if (obj1.hasOwnProperty(key)) {
        if (obj1[key] !== obj2[key]) {
          differences = {
            [key]: {
              compData: obj1[key],
              previousData: obj2[key]
            }
          };
        }
      }
    }
    for (const key in obj2) {
      if (obj2.hasOwnProperty(key) && !obj1.hasOwnProperty(key)) {
        differences = {
          [key]: {
            compData: undefined,
            previousData: obj2[key]
          }
        };
      }
    }
    return differences;
  }

  checkForSaveNewTasks(actionType?: string) {
    const uiFlowchart = JSON.parse(sessionStorage.getItem('ui.flowchart'))
    const isTask = uiFlowchart.operators.hasOwnProperty(this.selectedTask.id)
    const currentTask = JSON.parse(sessionStorage.getItem('currentTask'));
    if (isTask && currentTask && currentTask.id === this.selectedTask.id && this.selectedTask &&
      this.selectedTask?.data?.type?.taskId && !this.selectedTask?.data?.type?.taskInstanceId &&
      this.propertyComponentComponent &&
      this.propertyComponentComponent.isDynamicFormValid &&
      this.propertyComponentComponent.isAdvancedFormValid &&
      this.propertyComponentComponent.isScriptValid &&
      this.propertyComponentComponent.isValidationSuccess) {
      const dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedTask.title + ' ?',
        actionType: actionType,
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

  checkForSaveOldTasks(dupData, actionType?: string) {
    if (dupData && this.selectedTask) {
      const previousData = dupData.find(tmp => tmp.id === this.selectedTask.id);
      const formData = JSON.parse(sessionStorage.getItem('currentTask'));
      if (formData && previousData && formData?.id === previousData?.id) {
        this.helperService.removeKeyFromObject(formData.basicInfo.taskMetaData, 'undefined');
        const data = { formData: {}, component: {} };
        data['formData']['metaInfo'] = formData.basicInfo.taskMetaData;
        data['component']['taskId'] = formData.taskId;
        data['component']['componentType'] = previousData.data.data.componentType;
        data['component']['componentGroup'] = previousData.data.uiJson.data.type.componentGroup;
        if (formData.advancedDynamicInfo && Object.keys(formData.advancedDynamicInfo).length > 0) {
          data['formData']['metaInfo']['hasMultiInOut'] = formData.advancedDynamicInfo.hasMultiInOut;
          data['formData']['metaInfo']['multiInOut'] = formData.advancedDynamicInfo.inputsConfiguration;
        }
        const compData = this.metaGeneratorService.generate(data);
        this.helperService.removeUndefinedFromObject(compData);
        if ((previousData && formData.taskId === previousData.data.data.taskId) &&
          (formData.id === previousData.id) &&
          (!_.isEqual(compData['data'], previousData['data']['data'].taskMetaData))
        ) {
          const differences = this.findDifferences(compData['data'], previousData['data']['data'].taskMetaData);
          if (differences && (differences?.pySparkScript && (differences?.pySparkScript.compData.trim() === differences?.pySparkScript.previousData.trim()))) {
            // Remove confirm dialog for scripts with trim
          } else {
            const dialogConfiguration = {
              title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
              content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedTask.title + ' ?',
              action: 'save-metainfo',
              actionType,
              reset: 'discard-metainfo',
              showClose: false
            };
            this.confirmationDialog(dialogConfiguration);
            sessionStorage.removeItem('currentTask');
            return false;
          }
        }
        if (this.propertyComponentComponent && this.propertyComponentComponent.confChanged) {
          const dialogConfiguration = {
            title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
            content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.save_changes_for`) + this.selectedTask.title + ' ?',
            action: 'save-metainfo',
            actionType,
            reset: 'discard-metainfo',
            showClose: false
          };
          this.confirmationDialog(dialogConfiguration);
          sessionStorage.removeItem('currentTask');
          return false;
        }
        return true;
      }
      return true;
    } else {
      return true;
    }
  }

  unUpdatedChanges(data) {
    if (data.data.taskInstanceId) {
      const component = this.jobInfo.tasks.find(c => c.taskInstanceId === data.data.taskInstanceId);
      const compDiff = this.findDifferences(data.data, component);
      this.compSaveDiff.push(compDiff);
    } else {
      this.compSaveDiff.push(data.data);
    }
  }

  openCloseCompPanel() {
    this.taskPanel = (this.taskPanel === 'open' ? 'closed' : 'open');
    if (this.taskPanel === 'closed') {
      this.taskPanelStyle['margin-left'] = '0px';
      if (this.ngFlowchartInstance) {
        this.ngFlowchartInstance.leftPadding = '0rem';
      }
      setTimeout(() => {
        this.showOpenTaskPanel = true
        if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft && this.screenSize === 'Top') {
          this.propertyComponentComponent.nameMarginLeft = '1.9rem';
        }
      }, 100);
    } else {
      this.taskPanelStyle['margin-left'] = '5px';
      if (this.ngFlowchartInstance) {
        this.ngFlowchartInstance.leftPadding = '18.4rem';
      }
      setTimeout(() => {
        if (this.propertyComponentComponent && this.propertyComponentComponent.nameMarginLeft)
          this.propertyComponentComponent.nameMarginLeft = '0rem';
      }, 100);
      this.showOpenTaskPanel = false
    }
  }

  openCloseChatpanel() {
    this.rightPanelStyle.width = '22.8rem'
    this.chatPanel = !this.chatPanel;
    this.rightPanel = this.chatPanel ? 'open' : 'closed';
    if (this.navigatorLan === 'ar') {
      this.rightPanelStyle.right = this.chatPanel ? '65.7rem' : '110px';
    } else {
      this.rightPanelStyle.right = this.chatPanel ? '15px' : '110px';
    }
    this.rightPanelStyle.display = this.chatPanel ? 'block' : 'none';
    this.finderPanel = false;
    this.jobPanel = false
    this.openLogsPanel = false
    this.propPannelWidth()
  }


  openCloseRightPanel() {
    this.rightPanelStyle.width = '22.8rem'
    this.openLogsPanel = !this.openLogsPanel;
    this.rightPanel = this.openLogsPanel ? 'open' : 'closed';
    if (this.navigatorLan === 'ar') {
      this.rightPanelStyle.right = this.openLogsPanel ? '65.7rem' : '110px';
    } else {
      this.rightPanelStyle.right = this.openLogsPanel ? '15px' : '110px';
    }
    this.rightPanelStyle.display = this.openLogsPanel ? 'block' : 'none';
    this.finderPanel = false;
    this.jobPanel = false
    this.chatPanel = false
    this.propPannelWidth()
    if (this.openLogsPanel) {
      this.refreshLogs();
    }
  }

  toggleJobPanel() {
    this.rightPanelStyle.width = '22.8rem'
    this.searchTask.setValue('')
    this.applyFilter('')
    this.jobPanel = !this.jobPanel;
    this.rightPanel = this.jobPanel ? 'open' : 'closed';
    if (this.navigatorLan === 'ar') {
      this.rightPanelStyle.right = this.jobPanel ? '65.7rem' : '0px';
    } else {
      this.rightPanelStyle.right = this.jobPanel ? '15px' : '110px';
    }
    this.rightPanelStyle.display = this.jobPanel ? 'block' : 'none';
    this.propPannelWidth();
    this.openLogsPanel = false;
    this.chatPanel = false
    this.finderPanel = false;
  }

  propPannelWidth() {
    if (this.expandChatwindow) {
      this.propPanelStyle.width = `calc(100% - (30.5rem))`;
      this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `0.2rem` : `${this.boxWidth25 + .2}rem`
      this.propPanelStyle.right = this.navigatorLan !== 'ar' ? `${this.boxWidth25 + .2}rem` : `${this.boxWidth18 + .2}rem`
      return
    }
    if (this.taskPanel === 'open' && this.rightPanel === 'open' && !this.expandChatwindow) {
      {
        this.propPanelStyle.width = `calc(100% - (23.5rem))`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `0.2rem` : `${this.boxWidth25 + .2}rem`
        this.propPanelStyle.right = this.navigatorLan !== 'ar' ? `${this.boxWidth25 + .2}rem` : `${this.boxWidth18 + .2}rem`
      }
    } else if (this.taskPanel === 'open' && this.rightPanel === 'closed') {
      {
        this.propPanelStyle.width = `calc(100%)`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? '0' : `0`;
        this.propPanelStyle.right = this.navigatorLan !== 'ar' ? `0` : `${this.boxWidth18 + .2}rem`
      }
    } else if (this.taskPanel === 'closed' && this.rightPanel === 'open') {
      {
        this.propPanelStyle.width = `calc(100% - ${this.boxWidth25 - 2.3}rem)`;
        this.propPanelStyle.left = this.navigatorLan !== 'ar' ? `0.2rem` : `${this.boxWidth25 + .2}rem`;
        this.propPanelStyle.right = this.navigatorLan !== 'ar' ? `${this.boxWidth25 + .2}rem` : `0`
      }
    } else {
      {
        this.propPanelStyle.width = `calc(100%)`;
        this.propPanelStyle.left = `0`;
        this.propPanelStyle.right = `0`
      }
    }
  }

  zoomIn(e) {
    this.ngFlowchartInstance.zoomIn(e);
    this.possibleZooms = this.ngFlowchartInstance.possibleZooms
    this.currentZoom = this.ngFlowchartInstance.currentZoom
  }

  zoomOut(e) {
    this.ngFlowchartInstance.zoomOut(e);
    this.possibleZooms = this.ngFlowchartInstance.possibleZooms
    this.currentZoom = this.ngFlowchartInstance.currentZoom
  }

  changeSplitArea(screenSize) {
    this.screenSize = screenSize;
    this.propPannelWidth();
    switch (screenSize) {
      case 'Top': {
        this.propPanelStyle.height = 'calc(100vh - 82px)';
        this.propPanelStyle.display = 'block';
        setTimeout(() => {
          if (this.showOpenTaskPanel) {
            this.propertyComponentComponent.nameMarginLeft = '1.9rem';
          } else {
            this.propertyComponentComponent.nameMarginLeft = '0rem';
          }
        }, 100);
        this.showArea2 = false;
        break;
      }
      case 'Bottom': {
        // this.openLogsPanel = this.jobPanel === true ? false : true
        this.propPanelStyle.height = '0px';
        this.propPanelStyle.display = 'none';
        this.showArea2 = true;
        break;
      }
      case 'Center': {
        this.propPanelStyle.height = '60vh';
        this.propPanelStyle.display = 'block';
        setTimeout(() => {
          this.propertyComponentComponent.nameMarginLeft = '0rem';
        }, 100);
        this.showArea2 = false;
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
    this.ngFlowchartInstance.deleteSelected();
    this.editorService.deleteTask(selectedComponent.id);
    this.hideProperty = true;
    this.saveJobFlag = false;
  }

  onSaveEventProperty(event) {
    this.selectedEvent = event;
    this.checkConnectionService = false;
    this.updateJob();
    setTimeout(() => {
      this.checkConnectionService = true;
    }, 2000);
  }

  private getWorkflowJson(jobId: string) {
    return {
      jobId: jobId,
      workFlowJson: this.editorService.getWorkflowJson(),
      spaceKey: sessionStorage.getItem('bvz_spacekey')
    };
  }

  processJobSaveResult(saveJob, saveWorkFlow) {
    this.jobInfo = saveJob['data'];
    sessionStorage.setItem('currentJob', JSON.stringify(this.jobInfo));
    const lStorage = JSON.parse(sessionStorage['ui.flowchart']);
    const componentList = this.jobInfo['tasks'];
    for (const comp of componentList) {
      if (lStorage.operators[comp['UiId']] && lStorage.operators[comp['UiId']].type) {
        lStorage.operators[comp['UiId']].type.action = comp['action'];
        lStorage.operators[comp['UiId']].type.taskInstanceId = comp['taskInstanceId'];
        lStorage.operators[comp['UiId']].type.gUid = comp['gUid'];
      }
    }
    sessionStorage.setItem('ui.flowchart', JSON.stringify(lStorage));
    let data = sessionStorage.getItem('com.job') || '';
    if (data && data !== 'null') {
      data = this.base64Service.decode(data);
      const cpData = JSON.parse(data);
      for (const comp of cpData) {
        if (lStorage.operators[comp.id]) {
          comp.data.data.taskInstanceId = lStorage.operators[comp.id].type.taskInstanceId;
          comp.data.uiJson.data.type.taskInstanceId = lStorage.operators[comp.id].type.taskInstanceId;
          comp.data.uiJson.data.type.gUid = lStorage.operators[comp.id].type.gUid;
          comp.data.uiJson.data.type.action = lStorage.operators[comp.id].type.action;
          comp.data.data.action = lStorage.operators[comp.id].type.action;
          comp.data.data.gUid = lStorage.operators[comp.id].type.gUid;
        }
        if (comp.data.data.changeFlag) {
          delete comp.data.data.changeFlag;
        }
      }
      const $flowchart = $('#job_flowchart');
      const flowchartData = $flowchart.flowchart('getData');
      for (const comp of Object.keys(flowchartData.operators)) {
        if (lStorage.operators[comp] && lStorage.operators[comp].type) {
          flowchartData.operators[comp].type.taskInstanceId = lStorage.operators[comp].type.taskInstanceId;
          flowchartData.operators[comp].type.gUid = lStorage.operators[comp].type.gUid;
          flowchartData.operators[comp].type.action = lStorage.operators[comp].type.action;
          flowchartData.operators[comp].type.invocationMethodType = lStorage.operators[comp].type.invocationMethodType;
        }
      }
      $flowchart.flowchart('setDBOperatorData', flowchartData);
      sessionStorage.setItem('com.job', this.base64Service.encode(JSON.stringify(cpData)));
      this.editorService.setJobTasksData();
    }
    (saveWorkFlow || '')['data']['workFlowJson']['ui.flowchart'] = JSON.stringify(lStorage);
    this.changeSplitArea('Bottom');
    this.saveJobFlag = true;
    const saveWorkFlow1$ = this.workflowService.updateJobWorkflow(this.getWorkflowJson(this.jobInfo.jobId));
    forkJoin([saveWorkFlow1$])
      .subscribe(([workflow]) => {
      });
    this.checkJobCurrentInfo();
    this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
      `pipelineAllData.snackBar.job_updation_success`), '', {
      type: 'success'
    });
  }

  private invokeJobCreation(body: IJob, type: string, isNavigate = false) {
    this.activateJobIcon = true;
    this.compSaveDiff = [];
    forkJoin({
      saveJob: this.jobService[type](body),
      saveWorkFlow: this.workflowService.updateJobWorkflow(this.getWorkflowJson(body.jobId))
    })
      .subscribe(({ saveJob, saveWorkFlow }) => {
        if (saveJob['success'] && (saveWorkFlow || '')['success'] &&
          saveJob['message'] !== 'Operation denied' && (saveWorkFlow || '')['message'] !== 'Operation denied') {
          this.processJobSaveResult(saveJob, saveWorkFlow);
          if (isNavigate) {
            setTimeout(() => {
              this.router.navigateByUrl(`/${this.urlNavigate}`)
            }, 500);
          }
        } else {
          if (saveJob['message'] === 'Operation denied' || (saveWorkFlow || '')['message'] === 'Operation denied') {
            sessionStorage.clear();
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
              type: 'error'
            });
            setTimeout(() => {
              this.router.navigateByUrl('jobs');
            }, 1000);
          } else {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Please try again!', {
              type: 'error'
            });
            this.saveJobFlag = false;
          }
        }
        if (this.updateActivateLoader) {
          this.activateDeactivateJob()
          this.updateActivateLoader = false;
        }
      }, error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
        this.saveJobFlag = false;
      });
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

  checkSaveChanges(changeType = '') {
    let saveChange = true;
    if (this.selectedTask) {
      const comp = this.editorService.getTaskDataById(this.selectedTask.id);
      if (comp.success) {
        const tempdata = sessionStorage.getItem('com.job') || '';
        if (tempdata && tempdata !== 'null') {
          const dupData = JSON.parse(this.base64Service.decode(tempdata));
          saveChange = this.checkForSaveOldTasks(dupData, changeType);
        }
      } else {
        saveChange = this.checkForSaveNewTasks(changeType);
      }
    }
    return saveChange;
  }

  // generateJobs(components: Task[]): Job[] {
  //   const jobs: Job[] = [];
  //   const visited = new Set<string>();
  //   const findChain = (task: Task, tasks: Task[]): Task[] => {
  //     const chain: Task[] = [task];
  //     let current = task;
  //     while (current.nextTasks.length > 0) {
  //       const nextId = current.nextTasks[0];
  //       const nextTask = tasks.find(t => t.taskInstanceId === nextId);
  //       if (!nextTask || visited.has(nextTask.taskInstanceId)) break;
  //       chain.push(nextTask);
  //       visited.add(nextTask.taskInstanceId);
  //       current = nextTask;
  //     }
  //     return chain;
  //   };
  //   let jobCounter = 0;
  //   components.forEach((task) => {
  //     if (!visited.has(task.taskInstanceId) && task.prevTasks.length === 0) {
  //       visited.add(task.taskInstanceId);
  //       const chain = findChain(task, components);
  //       jobs.push({
  //         parentJobId: this.jobInfo.jobId,
  //         jobId: this.jobInfo?.multiTaskJobs?.[jobCounter]?.jobId ? this.jobInfo?.multiTaskJobs[jobCounter]?.jobId : `job_${Date.now()}${Math.floor(Math.random() * 100)}`,
  //         jobsBaseInfoId: this.jobInfo.jobsBaseInfoId,
  //         jobName: task.taskName,
  //         isActive: true,
  //         isRunning: true,
  //         tasks: chain,
  //         dockerConfig: {
  //           confType: "low",
  //           memoryLimit: "1024Mi",
  //           memoryRequest: "500Mi",
  //           cpuLimit: "500m",
  //           cpuRequest: "100m",
  //           instances: 1
  //         },
  //         executionDetails: {}
  //       });
  //       jobCounter++;
  //     }
  //   });
  //   return jobs;
  // }
  updateJob(isNavigate = false) {
    if (this.propertyComponentComponent && this.propPanelStyle.display === 'block' && this.selectedTask) {
      const saveChanges = this.checkSaveChanges('update');
      if (!saveChanges) {
        return;
      }
    }
    if (this.jobInfo && this.jobInfo != null && this.jobInfo.jobId) {
      const components = this.editorService.getAllTaskMetadata();
      // let multitaskJobs
      // if(this.jobInfo?.isMultipleTask){
      //    multitaskJobs = this.generateJobs(components)
      // }
      if (components) {
        components.forEach(e => {
          if (e.changeFlag) {
            if (this.jobInfo.isRunning && e.action === 'start') {
              e.action = 'refresh';
            } else if (this.jobInfo.isRunning && e.isDeploy === true && e.action === 'stop') {
              e.action = 'start';
            }
            delete e.changeFlag;
          } else if (this.jobInfo.isRunning && e.isDeploy === true && e.action === 'refresh') {
            e.action = 'start';
          } else if (this.jobInfo.isRunning && e.isDeploy === true && e.action === undefined) {
            e.action = 'start';
          }
          else if (!this.jobInfo.isRunning) {
            e.action = 'stop';
          }
          if (e.hasOwnProperty('preConditionCheck')) {
            e['preConditionCheck'] = 'None';
          }
          if (e.taskMetaData && e.taskMetaData.partitionColumns) {
            if (typeof (e.taskMetaData.partitionColumns[0]) === 'object') {
              let tempPCObj = [];
              e.taskMetaData.partitionColumns.forEach(pc => tempPCObj.push(pc.name));
              e.taskMetaData.partitionColumns = tempPCObj;
            }
          }
          if (e.taskMetaData && e.taskMetaData.gcsPartitionKey) {
            if (typeof (e.taskMetaData.gcsPartitionKey[0]) === 'object') {
              let tempPCObj = [];
              e.taskMetaData.gcsPartitionKey.forEach(pc => tempPCObj.push(pc.name));
              e.taskMetaData.gcsPartitionKey = tempPCObj;
            }
          }
        });
      }
      const body: IJob = {
        jobId: this.jobInfo.jobId,
        jobsBaseInfoId: this.jobInfo.jobsBaseInfoId,
        isScheduled: this.jobInfo.isScheduled,
        concurrencyPolicy: this.jobInfo.concurrencyPolicy,
        timeZoneString: this.jobInfo.timeZoneString,
        triggerCron: this.jobInfo.triggerCron,
        timeZone: this.jobInfo.timeZone,
        spaceKey: this.jobInfo.spaceKey,
        createdBy: this.jobInfo.createdBy,
        updatedBy: sessionStorage['bvz_userid'],
        jobDefinition: {
          name: this.jobInfo.jobDefinition.name,
          desc: this.jobInfo.jobDefinition.desc,
        },
        containerImageName: this.jobInfo.containerImageName,
        containerImageVersion: this.jobInfo.containerImageVersion,
        mainApplicationFile: this.jobInfo.mainApplicationFile,
        tasks: components || [],
        alertMetadata: this.jobInfo.alertMetadata || {}
        // isMultipleTaskEnable: this.jobInfo.isMultipleTaskEnable ?? false,
        // isMultipleTask: this.jobInfo.isMultipleTask ?? false
      }
      // if (!this.jobInfo.isMultipleTaskEnable) {
      //   body.tasks = components || []
      // } else {
      //   body.multiTaskJobs = multitaskJobs
      // }
      if (this.jobInfo.dockerConfig) {
        body.dockerConfig = {
          confType: this.jobInfo.dockerConfig.confType,
          cpuLimit: this.jobInfo.dockerConfig.cpuLimit,
          cpuRequest: this.jobInfo.dockerConfig.cpuRequest,
          instances: this.jobInfo.dockerConfig.instances,
          memoryLimit: this.jobInfo.dockerConfig.memoryLimit,
          memoryRequest: this.jobInfo.dockerConfig.memoryRequest
        }
      } else if (this.jobInfo.rayConfig) {
        if (this.jobInfo.rayConfig.head && this.jobInfo.rayConfig.worker && Array.isArray(this.jobInfo.rayConfig.worker)) {
          body.rayConfig = {
            head: {
              cpu: this.jobInfo.rayConfig.head.cpu,
              memory: this.jobInfo.rayConfig.head.memory,
              limitCpu: this.jobInfo.rayConfig.head.limitCpu,
              limitMemory: this.jobInfo.rayConfig.head.limitMemory,
              executionDetails: this.jobInfo?.rayConfig?.head?.executionDetails || null
            },
            worker: this.jobInfo.rayConfig.worker.map(worker => ({
              cpu: worker.cpu,
              memory: worker.memory,
              limitCpu: worker.limitCpu,
              limitMemory: worker.limitMemory,
              replicas: worker.replicas,
              minReplicas: worker.minReplicas,
              maxReplicas: worker.maxReplicas,
              executionDetails: worker?.executionDetails || null
            }))
          };
        }
      }
      else {
        body.sparkConfig = {
          confType: this.jobInfo.sparkConfig.confType,
          driverCpu: this.jobInfo.sparkConfig.driverCpu,
          driverMemory: this.jobInfo.sparkConfig.driverMemory,
          executorCpu: this.jobInfo.sparkConfig.executorCpu,
          executorMemory: this.jobInfo.sparkConfig.executorMemory,
          numExecutors: this.jobInfo.sparkConfig.numExecutors
        }
      }
      this.invokeJobCreation(body, 'updateJob', isNavigate);
    }
  }

  private invokeJobDeletion() {
    if (this.jobInfo && this.jobInfo != null && this.jobInfo.jobId) {
      this.jobService.deleteJob(this.jobInfo.jobId).subscribe(
        result => {
          if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_deleted`), '', { type: 'success' });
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

  deleteJob() {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
      content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_you_want_to_delete_job`),
      action: 'delete-job',
      reset: '-',
      showClose: false
    };
    this.confirmationDialog(dialogConfiguration);
  }

  updateVersion(showSnackBarMsg = true) {
    this.jobService.updateJobVersion(this.jobInfo).subscribe(result => {
      if (result && result.hasOwnProperty('success')) {
        if (showSnackBarMsg) {
          this.snackBarService.open('Job Version Updated Successfully', '', { type: 'success' });
          this.getJobVersion();
          this.getJobById(this.jobInfo.jobId);
          setTimeout(() => {
            this.loaderSpinner = false;
          }, 3000)
        }
      } else {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
          type: 'error'
        });
        this.loaderSpinner = false;
      }
    })
  }

  previewModeJob(showSnackBarMsg = true) {
    this.jobService.previewModeJob(this.jobInfo).subscribe(result => {
      if (result && result.hasOwnProperty('success')) {
        if (showSnackBarMsg) {
          if (result.data.isRunning) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_development_activated`), '', { type: 'success' });
          } else {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_development_deactivated`), '', { type: 'success' });
          }
          this.getJobById(this.jobInfo.jobId);
          setTimeout(() => {
            if (this.jobInfo.isRunning && !this.handlePanel) {
              if (!this.openLogsPanel) {
                this.openCloseRightPanel();
              }
              this.propPannelWidth()
              this.logTabIndex = 1;
              this.jobAdvanceLogComponent.getActiveLogsByJobId(this.jobInfo.jobId);
            }
            this.handlePanel = false
          }, 2000)
        }
      } else {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
          type: 'error'
        });
        setTimeout(() => {
          this.router.navigateByUrl('jobs');
        }, 1000);
      }
    })
  }

  activeteJob(event) {
    if (event === true) {
      this.handlePanel = true
      this.previewModeJob()
    }
  }

  activateDeactivateJob(showSnackBarMsg = true) {
    this.jobService.activeOrDeactivateJob(this.jobInfo).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
          if (showSnackBarMsg) {
            this.getJobById(this.jobInfo.jobId);
            setTimeout(() => {
              if (this.jobInfo?.isRunning) {
                if (!this.openLogsPanel) {
                  this.openCloseRightPanel();
                }
                this.propPannelWidth();
                this.logTabIndex = 1;
                if (this.jobAdvanceLogComponent) {
                  this.jobAdvanceLogComponent.getActiveLogsByJobId(this.jobInfo.jobId);
                }
              }
            }, 2000)
          }
        } else {
          if (result['message'] === 'Operation denied') {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.operation_denied`), 'Privilege revoked!', {
              type: 'error'
            });
            setTimeout(() => {
              this.router.navigateByUrl('jobs');
            }, 1000);
          } else {
            const resultObject = (result && result.hasOwnProperty('message')) ?
              { message: result.message, action: '' } : { message: 'Error: Service not responding', action: 'Try Again!' };
            if (showSnackBarMsg) {
              this.snackBarService.open(resultObject.message, resultObject.action, { type: 'error' });
            }
            this.checkAndloadJob();
          }
        }
      },
      error => {
        if (showSnackBarMsg) {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
      }
    );
  }

  updateJobVersion() {
    if (this.jobVersion?.isNewerVersionAvailable) {
      if (this.jobInfo != null && this.jobInfo.hasOwnProperty('jobId')) {
        let dialogConfiguration = {
          title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
          action: 'jobVersion',
          reset: '*',
          showClose: false
        };
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_update_version`
        )
        this.confirmationDialog(dialogConfiguration);
      }
    }
  }

  previewMode() {
    if (this.jobInfo != null && this.jobInfo.hasOwnProperty('jobId')) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'previewMode',
        reset: '*',
        showClose: false
      };

      if (!this.jobInfo.isPreviewModeEnabled) {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_start_development_mode`
        )
      } else {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_stop_development_mode`
        )
      }
      this.confirmationDialog(dialogConfiguration);
    }
  }

  activateOrDeactivateJob() {
    // const changes = this.checkSaveChanges('activate/deactivate-job');
    if (this.compSaveDiff && this.compSaveDiff.length && !this.jobInfo.isRunning) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'update&change-status',
        content: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.job_is_not_updated_Do_you_want_to_update_and_activate_Job`
        ),
        reset: 'discard-update-status',
        showClose: false
      };
      this.confirmationDialog(dialogConfiguration);
    } else if (this.jobInfo != null && this.jobInfo.hasOwnProperty('jobId')) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'activate/deactivate-job',
        reset: '*',
        showClose: false
      };
      if (this.jobInfo.isRunning) {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_deactivate_job`
        )
      } else {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_activate_job`
        )
      }
      this.confirmationDialog(dialogConfiguration);
    }
  }

  private generateComponentMeta(basic: any, metadata: any) {
    const component = this.selectedTask.data.type;
    if (this.selectedTask.data.type.UiId !== this.selectedTask.id) {
      this.selectedTask.data.type.UiId = this.selectedTask.id;
    }
    // const data: IJobComponent = {
    const data: IJobTask = {
      taskId: component.taskId,
      UiId: component.UiId,
      taskInstanceId: component.taskInstanceId,
      taskName: component.name,
      action: (component.action) ? component.action : 'stop',
      nextTasks: [],
      prevTasks: [],
      taskMetaData: metadata,
      taskDesc: '',
      group: component.group,
    };

    if (basic.jobType === 'batch') {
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
      uiJson: this.selectedTask,
      data: data
    };
  }

  changeFlowChart(ev) {
    const event = {
      "taskId": this.selectedTask.id,
      "inputCount": ev.in,
      "outputCount": ev.out
    };
    this.changeSplitArea('Bottom');
    this.ngFlowchartInstance.inOutChange(event);
    sessionStorage.setItem(this.selectedTask.id + '_basicInfo', JSON.stringify(this.propertyComponentComponent.basicInfoForm.value));
  }

  changeOperatorColor(ev) {
    this.ngFlowchartInstance.changeColor(ev);
  }
  changeInputFlowChart(ev) {
    const event = {
      "taskId": this.selectedTask.id,
      "inputCount": ev.in,
      "outputCount": ev.out
    };
    this.ngFlowchartInstance.inOutChange(event);
  }

  removeFlowChartLink() {
    const $flowchart = $('#job_flowchart');
    const flowchartData = $flowchart.flowchart('getData');
    const inCount = Object.keys(flowchartData.operators[this.selectedTask.id].properties.inputs).length;
    const outCount = Object.keys(flowchartData.operators[this.selectedTask.id].properties.outputs).length;
    const event = {
      "taskId": this.selectedTask.id,
      "inputCount": inCount,
      "outputCount": outCount - 1
    };
    this.changeSplitArea('Bottom');
    this.ngFlowchartInstance.inOutChange(event);
    this.propertyComponentComponent.changeProperty(event.outputCount);
  }

  deleteLinkWithIndex(ev) {
    const event = {
      "taskId": this.selectedTask.id,
      "index": ev,
    };
    this.ngFlowchartInstance.deleteIndex(event);
  }

  confChangedEvent(ev) {
    if (this.jobInfo.isRunning) {
      const components = this.editorService.getAllTaskMetadata();
      components.forEach(cp => {
        if (cp.taskId === ev.taskId && cp.action === 'start') {
          cp.changeFlag = true;
        }
      });
      this.updateJob();
    }
  }
  previewComponentData(compId) {
    const $flowchart = $('#job_flowchart');
    const flowchartData = $flowchart.flowchart('getData');
    if (flowchartData.operators[compId.id] && flowchartData.operators[compId.id].type.hasOwnProperty('eventName')) {
      const eventId = flowchartData.operators[compId.id].type.eventName;
      this.loaderSpinner = true;
      setTimeout(() => {
        this.loaderSpinner = false;
      }, 5000);
    } else {
      return false;
    }
  }
  compActionEvent(ev, isClear = false) {
    const components = this.editorService.getAllTaskMetadata();
    let componentChanged = components.find(comp => comp.taskId === ev.taskId);
    componentChanged.action = (componentChanged.action === 'start' ? 'stop' : 'start');
    if (this.jobInfo.isRunning) {
      const body: IJob = {
        jobId: this.jobInfo.jobId,
        jobsBaseInfoId: this.jobInfo.jobsBaseInfoId,
        isScheduled: this.jobInfo.isScheduled,
        spaceKey: this.jobInfo.spaceKey,
        createdBy: this.jobInfo.createdBy,
        updatedBy: this.jobInfo.updatedBy,
        jobDefinition: {
          name: this.jobInfo.jobDefinition.name,
          desc: this.jobInfo.jobDefinition.desc,
        },
        containerImageName: this.jobInfo.containerImageName,
        containerImageVersion: this.jobInfo.containerImageVersion,
        mainApplicationFile: this.jobInfo.mainApplicationFile,
        tasks: components || [],
        alertMetadata: this.jobInfo.alertMetadata || {},
        // isMultipleTaskEnable: this.jobInfo.isMultipleTaskEnable ?? false
      };
      if (this.jobInfo.dockerConfig) {
        body.dockerConfig = {
          confType: this.jobInfo.dockerConfig.confType,
          cpuLimit: this.jobInfo.dockerConfig.cpuLimit,
          cpuRequest: this.jobInfo.dockerConfig.cpuRequest,
          instances: this.jobInfo.dockerConfig.instances,
          memoryLimit: this.jobInfo.dockerConfig.memoryLimit,
          memoryRequest: this.jobInfo.dockerConfig.memoryRequest
        }
      } else if (this.jobInfo.rayConfig) {
        if (this.jobInfo.rayConfig.head && this.jobInfo.rayConfig.worker && Array.isArray(this.jobInfo.rayConfig.worker)) {
          body.rayConfig = {
            head: {
              cpu: this.jobInfo.rayConfig.head.cpu,
              memory: this.jobInfo.rayConfig.head.memory,
              limitCpu: this.jobInfo.rayConfig.head.limitCpu,
              limitMemory: this.jobInfo.rayConfig.head.limitMemory,
              executionDetails: this.jobInfo?.rayConfig?.head?.executionDetails || null
            },
            worker: this.jobInfo.rayConfig.worker.map(worker => ({
              cpu: worker.cpu,
              memory: worker.memory,
              limitCpu: worker.limitCpu,
              limitMemory: worker.limitMemory,
              replicas: worker.replicas,
              minReplicas: worker.minReplicas,
              maxReplicas: worker.maxReplicas,
              executionDetails: worker?.executionDetails || null
            }))
          };
        }
      } else {
        body.sparkConfig = {
          confType: this.jobInfo.sparkConfig.confType,
          driverCpu: this.jobInfo.sparkConfig.driverCpu,
          driverMemory: this.jobInfo.sparkConfig.driverMemory,
          executorCpu: this.jobInfo.sparkConfig.executorCpu,
          executorMemory: this.jobInfo.sparkConfig.executorMemory,
          numExecutors: this.jobInfo.sparkConfig.numExecutors
        }
      }
    }
  }

  formatDynamicFlowChart(event) {
    if (event) {
      this.formatJobFlowchart()
    } else {
      return
    }
  }

  chatPanelClose(event) {
    if (event) {
      this.openCloseChatpanel()
    }
  }

  dynamicUpdateJob(event) {
    if (event) {
      setTimeout(() => {
        this.updateJob()
      }, 200);
    }
  }

  receiveMetaData(event) {
    if (event.taskData && event.metaData) {
        this.onComponentSelect(event.taskData)
        this.generateFromData(event.metaData.values)
        this.splitpropertypanel('Bottom')
    }
  }

  extractFromData(data: any) {
    const cleanedData: any = {};
    for (const key in data) {
      const value = data[key];
      if (value && typeof value === 'object' && 'value' in value) {
        cleanedData[key] = value.value;
      } else {
        cleanedData[key] = value;
      }
    }
    return cleanedData;
  }

  generateFromData(data) {
    let formValues = this.extractFromData(data)
    let formData: IFormData = {
      basicInfo: {
        batchWindow: "",
        gracePeriod: "60",
        failoverEvent: "",
        partitioningFactor: 1,
        isDynamicAllocationEnabled: false,
        taskMetaData: formValues
      },
      metaInfo: formValues
    };

    this.getPropertyFormData(formData)
    this.splitpropertypanel('Bottom')
  }

  getPropertyFormData(ev: IFormData) {
    const data = {
      component: <ITask>this.selectedTask.data.type,
      formData: ev
    };
    const metaData = this.metaGeneratorService.generate(data);
    if (metaData.success) {
      const jobComponentData = this.generateComponentMeta(ev.basicInfo, metaData['data']);
      const tempdata = sessionStorage.getItem('com.job') || '';
      if (tempdata && tempdata !== 'null') {
        let dupData = JSON.parse(this.base64Service.decode(tempdata));
        dupData = dupData.find(tmp => tmp.id === this.selectedTask.id);
        if (dupData) {
          jobComponentData['data']['changeFlag'] = this.checkDataChanges(dupData.data.data, jobComponentData.data);
        } else {
          jobComponentData['data']['changeFlag'] = true;
        }
      }
      this.editorService.saveTaskMetaInfo(jobComponentData);
      this.unUpdatedChanges(jobComponentData);
      if (sessionStorage[this.selectedTask.id + '_data'] &&
        sessionStorage[this.selectedTask.id + '_controls'] &&
        sessionStorage[this.selectedTask.id + '_basicInfo']) {
        sessionStorage.removeItem(this.selectedTask.id + '_basicInfo');
        sessionStorage.removeItem(this.selectedTask.id + '_data');
        sessionStorage.removeItem(this.selectedTask.id + '_controls');
      }
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.task_properties_saved`), '', {
        type: 'success'
      });
    } else {
      if (metaData['data'] === 'selected column error!!!') {
      } else
        if (data.component.taskId === 'task_17096156336328786' || data.component.taskId === 'task_17410110696087037') {
          switch (data.component.taskId) {
            case 'task_17096156336328786': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed', {
              type: 'error'
            });
              break;
            case 'task_17410110696087037': this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.specify_Table_Name_or_Query`), 'Save Failed', {
              type: 'error'
            });
              break;
          }
          this.editorService.restrictPanelClose();
        } else {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.component_properties_saving_failed`), '', {
            type: 'error'
          });
        }
    }
  }
  private clearWorkflow() {
    if (sessionStorage.getItem('session_ID')) {
      let jobId = this.route.snapshot.queryParamMap.get('id');
      let sessionId = sessionStorage.getItem('session_ID')
      let full_sessionId = `chat_${jobId}_${sessionId}`;
      sessionStorage.removeItem(full_sessionId);
      sessionStorage.removeItem('session_ID');
      sessionStorage.removeItem('final_state');
      sessionStorage.removeItem('approve_state');
      sessionStorage.removeItem('sub_state');
      localStorage.removeItem('approve_done');
      localStorage.removeItem('proceed_done');
    }
    sessionStorage.removeItem('com.job');
    sessionStorage.removeItem('currentJob');
    sessionStorage.removeItem('ui.flowchart');
    sessionStorage.removeItem('ui.event');
    sessionStorage.removeItem('currentPipeline');
    sessionStorage.removeItem('com.pipeline');
    sessionStorage.removeItem('currentComponent');
    sessionStorage.removeItem('currentTask');
    this.jobInfo = undefined;
    this.selectedTask = undefined;
    this.hideProperty = true;
    this.editorService.clearJobTasks();
  }

  private resetWorkflowEditor(action?: string) {
    this.clearWorkflow();
    this.ngFlowchartService.send({ action: 'ng-clear-editor' });
    this.initializeChartData();
    if (action && action === 'delete-job') {
      setTimeout(() => {
        this.router.navigateByUrl('jobs');
      }, 500);
    }
  }

  gotoMonitoring() {
    this.openDrawer(
      {
        title: 'Job Monitoring',
        component: 'job-monitoring',
        componentData: {
          jobId: this.jobInfo.jobId
        }
      }
    )
  }

  openDrawer(data) {
    this.dialog.open(DrawerWrapper, {
      data,
      height: 'calc(100vh - 40px)',
      width: '90vw',
      maxWidth: 'none',
      position: { right: '0', top: '0' },
      panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
    })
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
          case 'delete-job':
            this.activateJobIcon = false;
            this.exitFullScreen();
            this.invokeJobDeletion();
            break;
          case 'activate/deactivate-job':
            if (this.jobInfo.isRunning) {
              this.activateDeactivateJob();
            } else {
              this.activateDeactivateJob();
            }
            break;
          case 'previewMode':
            if (this.jobInfo) {
              this.previewModeJob();
            }
            break;
          case 'jobVersion':
            if (this.jobInfo) {
              this.loaderSpinner = true;
              this.updateVersion();
            }
            break;
          case 'update&change-status':
            this.updateActivateLoader = true;
            this.updateJob()
            break;
          case 'discard-update-status':
            this.compSaveDiff = [];
            this.activateOrDeactivateJob();
            break;
          case 'save-metainfo':
            this.propertyComponentComponent.saveComponentData();
            this.hideProperty = true;
            this.changeSplitArea('Bottom');
            // if (this.selectedTask) {
            //   $('#job_flowchart').flowchart('selectOperator', this.componentSelected);
            // }
            if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
              setTimeout(() => {
                const isNavigate = result.actionType === 'updateNavigate' ? true : false;
                this.updateJob(isNavigate);
              }, 500);
            }
            break;
          case 'discard-metainfo':
            if (this.componentSelected && this.selectedTask?.id !== this.componentSelected) {
              const flowchartObject = $('#job_flowchart').flowchart('getData');
              const inputComponents = [];
              const outputComponents = [];
              for (const [k1, v1] of Object.entries(flowchartObject.links)) {
                if (v1['toOperator'] === this.componentSelected) {
                  const operatorData = $('#job_flowchart').flowchart('getOperatorData', v1['fromOperator']).type;
                  inputComponents.push({
                    key: v1['fromOperator'],
                    value: operatorData.name || operatorData.taskName
                  });
                }
                if (v1['fromOperator'] === this.componentSelected) {
                  const operatorData = $('#job_flowchart').flowchart('getOperatorData', v1['toOperator']).type;
                  outputComponents.push({
                    key: v1['toOperator'],
                    value: operatorData.name || operatorData.taskName
                  });
                }
              }
              this.selectedTask = {
                id: this.componentSelected,
                title: $('#job_flowchart').flowchart('getOperatorTitle', this.componentSelected),
                data: $('#job_flowchart').flowchart('getOperatorData', this.componentSelected),
                misc: {
                  inputComponents: inputComponents,
                  outputComponents: outputComponents
                }
              };
              // $('#job_flowchart').flowchart('selectOperator', this.componentSelected);
            } else {
              this.hideProperty = true;
              this.changeSplitArea('Bottom');
            }
            if (result.actionType === 'update' || result.actionType === 'updateNavigate') {
              setTimeout(() => {
                const isNavigate = result.actionType === 'updateNavigate' ? true : false;
                this.updateJob(isNavigate);
              }, 500);
            }
            break;
          default: { }
        }

        if (result.action !== 'update-job' && result.action !== '-' && result.action !== '*'
          && result.action !== 'activate/deactivate-job' && result.action !== 'jobVersion' && result.action !== 'previewMode' &&
          result.action !== 'save-metainfo' && result.action !== 'discard-metainfo' && result.action !== 'update&change-status' && result.action !== 'discard-update-status') {
          // action: 'clear-editor'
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
    if (JSON.stringify(data1.taskMetaData) !== JSON.stringify(data2.taskMetaData)) {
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
    const com_job = (workFlowJson['com.job'] == null || workFlowJson['com.job'] === 'null') ? null :
      JSON.parse(this.base64Service.decode(workFlowJson['com.job']));

    if (com_job) {
      const index = com_job.findIndex(x => x.id === this.selectedTask.id);
      if (index !== -1) {
        com_job[index].data.data.taskName = updatedName;
        com_job[index].data.uiJson.data.properties.title = updatedName;
        com_job[index].data.uiJson.data.title = updatedName;
        com_job[index].data.uiJson.title = updatedName;
        com_job[index].data.uiJson.data.type.name = updatedName;
        sessionStorage.setItem('com.job', this.base64Service.encode(JSON.stringify(com_job)));
        // this.editorService.updateComponentName(this.selectedComponent.id, updatedName);
      }
    }

    const ui_flowchart = JSON.parse(workFlowJson['ui.flowchart']);
    const currentJob = JSON.parse(workFlowJson['currentJob']);
    ui_flowchart.operators[this.selectedTask.id].properties.title = updatedName;
    ui_flowchart.operators[this.selectedTask.id].type.name = updatedName;
    const compInd = currentJob.tasks.findIndex(x => x.UiId === this.selectedTask.id);
    if (compInd !== -1) {
      currentJob.tasks[compInd].taskName = updatedName;
    }
    sessionStorage.setItem('currentJob', JSON.stringify(currentJob));
    sessionStorage.setItem('ui.flowchart', JSON.stringify(ui_flowchart));
    this.selectedTask.title = updatedName;
    this.selectedTask.data.title = updatedName;
    this.selectedTask.data.properties.title = updatedName;
    this.selectedTask.data.type.name = updatedName;
    this.ngFlowchartInstance.renameSelectedComponent(updatedName);
  }

  copyDataToService(ids) {
    this.editorService.duplicateData(ids);
    this.saveJobFlag = false;
    const components = this.editorService.getAllTaskMetadata();
    const body: IJob = {
      jobId: this.jobInfo.jobId,
      jobsBaseInfoId: this.jobInfo.jobsBaseInfoId,
      isScheduled: this.jobInfo.isScheduled,
      spaceKey: this.jobInfo.spaceKey,
      createdBy: this.jobInfo.createdBy,
      updatedBy: sessionStorage['bvz_userid'],
      jobDefinition: {
        name: this.jobInfo.jobDefinition.name,
        desc: this.jobInfo.jobDefinition.desc,
      },
      containerImageName: this.jobInfo.containerImageName,
      containerImageVersion: this.jobInfo.containerImageVersion,
      mainApplicationFile: this.jobInfo.mainApplicationFile,
      tasks: components || [],
      alertMetadata: this.jobInfo.alertMetadata || {},
      // isMultipleTaskEnable: this.jobInfo.isMultipleTaskEnable ?? false
    };
    if (this.jobInfo.dockerConfig) {
      body.dockerConfig = {
        confType: this.jobInfo.dockerConfig.confType,
        cpuLimit: this.jobInfo.dockerConfig.cpuLimit,
        cpuRequest: this.jobInfo.dockerConfig.cpuRequest,
        instances: this.jobInfo.dockerConfig.instances,
        memoryLimit: this.jobInfo.dockerConfig.memoryLimit,
        memoryRequest: this.jobInfo.dockerConfig.memoryRequest
      }
    } else if (this.jobInfo.rayConfig) {
      if (this.jobInfo.rayConfig.head && this.jobInfo.rayConfig.worker && Array.isArray(this.jobInfo.rayConfig.worker)) {
        body.rayConfig = {
          head: {
            cpu: this.jobInfo.rayConfig.head.cpu,
            memory: this.jobInfo.rayConfig.head.memory,
            limitCpu: this.jobInfo.rayConfig.head.limitCpu,
            limitMemory: this.jobInfo.rayConfig.head.limitMemory,
            executionDetails: this.jobInfo?.rayConfig?.head?.executionDetails || null
          },
          worker: this.jobInfo.rayConfig.worker.map(worker => ({
            cpu: worker.cpu,
            memory: worker.memory,
            limitCpu: worker.limitCpu,
            limitMemory: worker.limitMemory,
            replicas: worker.replicas,
            minReplicas: worker.minReplicas,
            maxReplicas: worker.maxReplicas,
            executionDetails: worker?.executionDetails || null
          }))
        };
      }
    } else {
      body.sparkConfig = {
        confType: this.jobInfo.sparkConfig.confType,
        driverCpu: this.jobInfo.sparkConfig.driverCpu,
        driverMemory: this.jobInfo.sparkConfig.driverMemory,
        executorCpu: this.jobInfo.sparkConfig.executorCpu,
        executorMemory: this.jobInfo.sparkConfig.executorMemory,
        numExecutors: this.jobInfo.sparkConfig.numExecutors
      }
    }
    this.activateJobIcon = true;
    forkJoin({
      saveJob: this.jobService['updateJob'](body),
      saveWorkFlow: this.workflowService.updateJobWorkflow(this.getWorkflowJson(body.jobId))
    })
      .subscribe(({ saveJob, saveWorkFlow }) => {
        if (saveJob['success'] && (saveWorkFlow || '')['success'] &&
          saveJob['message'] !== 'Operation denied' && (saveWorkFlow || '')['message'] !== 'Operation denied') {
        }
      });
  }

  saveCopiedCompDataToLocalStorage(id) {
    this.editorService.saveDataToLocalStorage(id);
  }

  checkConnection(event) {
    if (this.checkConnectionService) { }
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

  checkForLinkUpdate(component) {
    this.saveJobFlag = false;
    this.previousDeletedComponentId = component.operatorid;
    this.changeSplitArea('Bottom');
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

  pushIntoVCS() {
    const dialogConfiguration = {
      type: 'Job',
      data: this.jobInfo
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
        this.checkAndloadJob();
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
