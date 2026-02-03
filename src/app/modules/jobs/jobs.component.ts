import { Component, HostListener, OnInit, Pipe, PipeTransform, TemplateRef, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackBarService } from '../../../app/core/helper/snack-bar.service';
import { ConfirmDialogComponent } from '../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { JobBaseInfoService } from '../service/job-base-info.service';
import { JobsService } from '../service/jobs.service';
import { PipelineService } from '../service/pipeline.service';
import { AppDialogComponent } from '../settings/modal-dialog/dialog';
import { ShareJobPipelineComponent } from '../../shared/components/share-job-pipeline/share-job-pipeline.component';
import { MatSidenav } from '@angular/material/sidenav';
import { CompActionService } from '../../shared/service/comp-action.service';
import { forkJoin, Subscription } from 'rxjs';
import { CreateJobDialogComponent } from '../editor/job-editor/create-job-dialog/create-job-dialog.component';
import { tableActions } from './job-list-actions'
import { JobDetailsComponent } from './job-details/job-details.component';
import { EtcUTCDatePipe } from '../../shared/pipe/etcUtc-date.pipe';
import { JobTrigggerComponent } from '../job-triggger/job-triggger.component';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
import { JobEditorComponent } from '../editor/job-editor/job-editor.component';
import { VcsPushPullComponent } from '../../shared/components/vcs-push-pull/vcs-push-pull.component';
let WebSocketinit: any = null;
@Component({
  selector: 'app-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.css']
})
export class JobsComponent implements OnInit {
  loader: boolean = false;
  socketCall: boolean = false;
  @ViewChild(ShareJobPipelineComponent) ShareJobComponent: ShareJobPipelineComponent;
  @ViewChild(JobDetailsComponent) JobDetailsComponent: JobDetailsComponent;
  @ViewChild(JobEditorComponent) JobEditorComponent: JobEditorComponent;
  jobUser: Array<any> = [];
  listBaseInfo: { key: string, value: string }[] = [
    {
      "key": "jobBaseInfo_16782812567607773",
      "value": "pipelineAllData.matOption.pySpark"
    },
    {
      "key": "jobBaseInfo_16717008130934126",
      "value": "pipelineAllData.matOption.scala_Spark"
    },
    {
      "key": "jobBaseInfo_17077216047007367",
      "value": "pipelineAllData.matOption.script_Executor"
    },
    {
      "key": "jobBaseInfo_16812925520744926",
      "value": "pipelineAllData.matOption.python"
    }
  ];
  jobList: Array<any> = [];
  fullJobList: string;
  filteredJob: string;
  filterValue: string = '';
  sharingPipeline: any;
  vcsJob: any;

  selectedJob: any;

  jobStatusControl = new FormControl([]);
  jobTypeControl = new FormControl([]);
  jobScheduleControl = new FormControl([]);
  jobRunningRecentControl = new FormControl([]);
  jobRunningOwnedControl = new FormControl([]);
  filteredJobStatus: any[] = [{ key: 'Interrupted', label: 'pipelineAllData.sameNames.interrupted' }, { key: 'Running', label: 'pipelineAllData.sameNames.running' }, { key: 'Failed', label: 'pipelineAllData.sameNames.failed' }, { key: 'Succeeded', label: 'pipelineAllData.sameNames.succeeded' }];
  listBaseInfoData: any[] = [{ key: 'PySpark', label: 'pipelineAllData.matOption.pySpark', value: 'jobBaseInfo_16782812567607773' }, { key: 'Scala Spark', value: 'jobBaseInfo_16717008130934126', label: 'pipelineAllData.matOption.scala_Spark' }, { key: 'Script Executor', value: 'jobBaseInfo_17077216047007367', label: 'pipelineAllData.matOption.script_Executor' }, { key: 'Python', value: 'jobBaseInfo_16812925520744926', label: 'pipelineAllData.matOption.python' }];
  jobSchedule: any[] = [{ key: 'true', label: 'pipelineAllData.sameNames.scheduled' }, { key: 'false', label: 'pipelineAllData.sameNames.not_Scheduled' }];
  recentVisited: any[] = [{ key: true, label: 'Recently Visited' }, { key: 'owner', label: 'Owned By Me' }];

  filterData = [
    {
      label: 'List Type',
      fields: this.listBaseInfoData.map(item => ({
        key: item.value,
        label: item.label,
        checked: false,
      })),
    },
    {
      label: 'Job State',
      fields: this.filteredJobStatus.map(item => ({
        key: item.key,
        label: item.label,
        checked: false,
      })),
    },
    {
      label: 'Scheduled',
      fields: this.jobSchedule.map(item => ({
        key: item.key,
        label: item.label,
        checked: false,
      })),
    },
    {
      label: 'Recent',
      fields: this.recentVisited.map(item => ({
        key: item.key,
        label: item.label,
        checked: false,
      })),
    },
  ]
  tableColumns = []

  @ViewChild('sharenav') sharenav: MatSidenav;
  @ViewChild('pushpullnav') pushpullnav: MatSidenav;

  @ViewChild('jobname') jobname!: TemplateRef<any>;
  @ViewChild('chipList') chipList!: TemplateRef<any>;
  @ViewChild('jobTypeImg') jobTypeImg!: TemplateRef<any>;

  @ViewChild("recentRuns") recentRuns!: TemplateRef<any>;
  @ViewChild("actionsTemplate") actionsTemplate!: TemplateRef<any>;

  private searchSubscription: Subscription;

  taskTypeImgs = {
    jobBaseInfo_16717008130934126: 'Spark',
    jobBaseInfo_16782812567607773: 'PySpark',
    jobBaseInfo_17077216047007367: 'Script Executor',
    jobBaseInfo_16812925520744926: 'Python',
    jobBaseInfo_17100276944578291: 'Ray',
  }
  isPinnedJob: boolean = false

  constructor(
    private router: Router,
    private activeRoute: ActivatedRoute,
    public jobservice: JobsService,
    public jobbaseinfoservice: JobBaseInfoService,
    private dialog: MatDialog,
    private snackbarservice: SnackBarService,
    private etcUTCDate: EtcUTCDatePipe,
    private _pipelineService: PipelineService,
    private compActionService: CompActionService,
    private TranslatePipeService: TranslatePipeService

  ) {
    this.loader = true;
    this._pipelineService.getUserPrivileges().subscribe(result => {
      this.getJobsList();
      this.jobUser = result?.userGroups?.users;
    })
  }

  ngOnInit(): void {
    this.resetSessionStorage();
    this.getJobBaseInfo();
    this.socketCall = true;
    this.WebsocketConnectORreConnect()
    // this.searchSubscription = this.compActionService.search.subscribe(data => {
    //   if (this.filteredJob)
    //     this.applyFilter(data)
    // });
  }

  ngAfterViewInit() {
    this.tableColumns = [
      { columnDef: 'jobDefinition.name', header: 'Name', template: this.jobname },
      { columnDef: 'isRunning', header: 'Status', template: this.chipList },
      { columnDef: 'jobsBaseInfoId', header: 'Type', template: this.jobTypeImg },
      { columnDef: '_createdUser', header: 'Created By' },
      { columnDef: '_records', header: 'Recent Runs', template: this.recentRuns },
      { columnDef: '_actions', header: 'Actions', template: this.actionsTemplate }
    ]
    // this.tableColumns = [
    //   {
    //     columnDef: [
    //       { columnDef: 'jobDefinition.name', type: 'text', class: "highlight-value" },
    //       {
    //         columnDef: 'status', type: 'text', dynamicClass:
    //         {
    //           Interrupted: 'state-warning-text',
    //           Failed: 'state-failed-text',
    //           Running: 'state-running-text',
    //           Succeeded: 'state-success-text',
    //           default: 'state-none-text'
    //         }
    //       }
    //     ], header: 'pipelineAllData.sameNames.name', multi: true, width: '19%', disabled: ''
    //   },
    //   { columnDef: 'isRunning', header: 'pipelineAllData.sameNames.status', chip: true, class: 'text-left', width: '9%' },
    //   {
    //     columnDef: 'jobsBaseInfoId', header: 'pipelineAllData.sameNames.type', class: 'text-center', img: {
    //       jobBaseInfo_16717008130934126: 'assets/images/task-icons/spark_type.svg',
    //       jobBaseInfo_16782812567607773: 'assets/images/task-icons/pySpark_type.svg',
    //       jobBaseInfo_17077216047007367: 'assets/images/task-icons/script_type.svg',
    //       jobBaseInfo_16812925520744926: 'assets/images/task-icons/python.svg',
    //     }, width: '9%'
    //   },
    //   { columnDef: '_createdUser', header: 'pipelineAllData.sameNames.created_By', userAvatar: true, width: '19%' },
    //   { columnDef: '_records', header: 'pipelineAllData.sameNames.recent_Runs', multiIcons: true, width: '19%', disableSort: true },
    //   { columnDef: '_actions', header: 'pipelineAllData.sameNames.actions', actionBtn: true, class: 'd_j_center', width: '25%', disableSort: true }
    // ]
  }

  resetSessionStorage() {
    sessionStorage.removeItem('com.pipeline');
    sessionStorage.removeItem('currentPipeline');
    sessionStorage.removeItem('ui.flowchart');
    sessionStorage.removeItem('ui.event');
    sessionStorage.removeItem('currentJob');
    sessionStorage.removeItem('com.job');
    sessionStorage.removeItem('currentComponent');
    sessionStorage.removeItem('currentTask');
  }

  WebsocketConnectORreConnect(): void {
    WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
    this.websocketcall();
  }

  websocketcall() {
    try {
      if (this.socketCall) {
        let StatusSocketCfg: any = {
          "key": 'job_status',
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
          if (datas.key.includes('job_status')) {
            const job = this.jobList.find(job => job.jobId === datas.jobId);
            if (job) {
              switch (datas.message) {
                case 'stop':
                  // this.getJobsList(false);
                  this.snackbarservice.open(`${job.jobDefinition.name} ` + this.TranslatePipeService.BDBtranslateService(
                    `pipelineAllData.snackBar.ran_successfully`), "", { type: 'success' });
                  break;
                case 'failed':
                  // this.getJobsList(false);
                  this.snackbarservice.open(`${job.jobDefinition.name} ` + this.TranslatePipeService.BDBtranslateService(
                    `pipelineAllData.snackBar.failed`), "", { type: 'warning' });
                  break
              }
            }
          }
        });
        WebSocketinit.onclose = (async (evt) => { });
      }
    } catch (err) {
    }
  }

  getJobBaseInfo() {
    this.jobbaseinfoservice.getAllJobBaseInfo().subscribe(result => {
      // this.listBaseInfo = [];
      if (result?.success) {
        if (result?.data.length > 0) {
          for (const data of result?.data) {
            // this.listBaseInfo.push({ key: data.jobBaseInfoId, value: data.jobType })

          }
        }
      } else {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
    })
  }

  pinJob(ev) {
    const pinnedJobs: any[] = this.jobList.filter(d => d?.jobDefinition?.isPinBy?.length > 0);
    if (ev?.jobDefinition?.isPinBy?.length > 0) {
      const isPinned = !ev?._isPinned;
      this.jobservice.pinJob(ev.jobId, isPinned).subscribe(result => {
        if (result.success) {
          setTimeout(() => {
            this.getJobsList(false)
          }, 100);
        }
      })
    }
    else if (pinnedJobs.length >= 10) {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.pin_limit_reached_Please_remove_an_item_to_pin_a_new_one`), '', { type: 'warning' })
    } else {
      const isPinned = !ev?._isPinned;
      this.jobservice.pinJob(ev.jobId, isPinned).subscribe(result => {
        if (result.success) {
          setTimeout(() => {
            this.getJobsList(false)
          }, 100);
        }
      })
    }

  }

  filterEmptyValues(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([key, value]) => value !== null && value !== undefined)
    );
  }

  handleClearRecords(event) {
    this.jobList = this.jobList.map((data) => {
      if (data.jobId === event) {
        return {
          ...data, records: [], _records:
            [
              {
                "icon": "",
                "data": {}
              },
              {
                "icon": "",
                "data": {}
              },
              {
                "icon": "",
                "data": {}
              },
              {
                "icon": "",
                "data": {}
              },
              {
                "icon": "",
                "data": {}
              }
            ],
          status: '',
          _borderState: ''
        };
      }
      return data;
    });
    this.fullJobList = JSON.stringify(this.jobList)
    this.filteredJob = JSON.stringify(this.jobList)
    this.jobservice.setAllJob(this.jobList);
  }

  getJobsList(isLoader = true) {
    this.loader = isLoader;
    const actions = [...tableActions];
    forkJoin({
      jobList: this.jobservice.getAllJob(),
      resetRuns: this.jobservice.getFiveJobsStatus()
    }).subscribe(({ jobList, resetRuns }) => {
      if (jobList.data && jobList.data.length > 0) {
        this.jobList = []
        const pinnedJobs: any[] = jobList.data.filter(d => d?.jobDefinition?.isPinBy?.length > 0);
        const unpinnedJobs: any[] = jobList.data.filter(d => !d?.jobDefinition?.isPinBy?.length);
        const allJobs = pinnedJobs.concat(unpinnedJobs);
        for (let i = 0; i < allJobs.length; i++) {
          const records = [];
          const item = allJobs[i];
          item._createdUser = this.getUserFromId(item?.createdBy)?.fullName?.trim() || '';
          item._updateUser = this.getUserFromId(item?.updatedBy);
          item._lastActivated = this.getUserFromId(item?.lastActionLog?.lastActivatedBy);
          item._lastDeactivated = this.getUserFromId(item?.lastActionLog?.lastDeactivatedBy);
          const resetRecords = resetRuns?.data?.find(recent => recent?.jobId === item.jobId);
          for (let index = 0; index < 5; index++) {
            if (resetRecords && resetRecords.records && resetRecords.records.length > index) {
              const rec = resetRecords.records[index];
              const startDate = rec.startedAt ? this.etcUTCDate.transform(rec.startedAt, 'medium') : null;
              const stoppedAt = rec.stoppedAt ? this.etcUTCDate.transform(rec.stoppedAt, 'medium') : null;
              const completedAt = rec.completedAt ? this.etcUTCDate.transform(rec.completedAt, 'medium') : null;
              const record = {
                "Status": rec.jobStatus === 'Done' ? 'Succeeded' : rec.jobStatus,
                "Started At": startDate,
                "Stopped At": stoppedAt,
                "Completed At": completedAt
              };
              const filteredRecord = this.filterEmptyValues(record);
              const icons = { Done: 'check_circle', 'Success With Exception': 'check_circle', Failed: 'close_circle', Interrupted: 'info_circle', Running: 'sync' }
              records.push({ icon: icons[rec.jobStatus], data: filteredRecord });
            }
            else {
              records.push({ icon: '', data: {} })
            }
          }
          item._records = records.reverse();
          item._isScheduled = item.isScheduled ? 'true' : 'false';
          item._borderState = item.status;
          item._isPinned = item?.jobDefinition?.isPinBy?.length > 0 ? true : false;
          item._actions = [];
          for (let j = 0; j < actions.length; j++) {
            const btn = actions[j];
            if (((btn.action === 'vcs' || btn.action === 'edit' || btn.action === 'delete') && item.isRunning) || ((btn.action === 'share' || btn.action === 'delete') && item?.isShared) || btn.action === 'empty') {
              btn.disabled = true;
            } else {
              btn.disabled = false;
            }
            if ((item.tasks.length && (btn.action === 'empty' || ((item.isRunning && btn.action === 'activate') || (!item.isRunning && btn.action === 'deactivate')))) ||
              (!item.tasks.length && (btn.action === 'deactivate' || btn.action === 'activate'))) {
              btn.hide = true;
            } else {
              btn.hide = false;
            }
            item._actions.push({ ...btn })
          }
          item._borderClass = {
            Interrupted: 'border-state-warning',
            Failed: 'border-state-failed',
            Running: 'border-state-running',
            Done: 'border-state-success',
            'Success With Exception': 'border-state-warning',
            default: 'border-state-none'
          }
          if (item.status === 'Done') {
            item.status = 'Succeeded'
          }
          this.jobList.push(item)
        }
        this.fullJobList = JSON.stringify(this.jobList)
        this.filteredJob = JSON.stringify(this.jobList)
        this.jobservice.setAllJob(this.jobList);
        if ((this.jobTypeControl?.value.length !== 0) || (this.jobStatusControl?.value.length !== 0) || (this.jobScheduleControl?.value.length !== 0) || (this.jobRunningOwnedControl?.value.length !== 0) || (this.jobRunningRecentControl?.value.length !== 0)) {
          this.filterJobListData()
        }
        this.activeRoute.params.subscribe(params => {
          if (params.jobTypeControl || params.jobStatusControl || params.jobScheduleControl || params.jobRunningOwnedControl || params.jobRunningRecentControl) {
            this.resetFilter(params);
          }
        })
      } else if (jobList && jobList.message) {
        this.snackbarservice.open(jobList.message, 'Try Again!', { type: 'error' });
      }
      this.loader = false;
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_unable_to_get_jobs`), 'Try Again!', { type: 'error' });
      this.loader = false;
    })
  }

  getUserFromId(userId: string = '') {
    const user = this.jobUser?.filter(user => user.id == userId)[0];
    if (user) return user;
    const sessionAuthInfo = JSON.parse(sessionStorage.getItem('bvz_authInfo'));
    const sessionUser = sessionAuthInfo?.user;
    if (sessionUser?.id == userId) {
      return sessionUser;
    }
    return null;
  }

  publishJob(data) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.sameNames.Register`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.Do you want to Register this ` + data.jobDefinition.name + ' ?'
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.yes`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.no`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === this.TranslatePipeService.BDBtranslateService(`pipelineAllData.headers.yes`)) {
        let body = {
          jobId: data.jobId,
          isApiEnabled: !data?.isApiEnabled
        }
        this.jobservice.jobAsApi(body).subscribe(res => {
          if (res.success) {
            this.snackbarservice.open(res.message, '', { type: 'success' });
            this.getJobsList();
            this.selectedJob = null
          }
        }, error => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        });
      }
    });
  }

  deleteJob(id: string) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.sameNames.delete_Job`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_this_Job`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.yes`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.no`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === this.TranslatePipeService.BDBtranslateService(`pipelineAllData.headers.yes`)) {
        this.jobservice.deleteJob(id).subscribe(data => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.succesfully_job_deleted`), '', { type: 'success' });
          this.getJobsList();
          this.selectedJob = null
          this.compActionService.resetSearchField(true);
        }, error => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        });
      }
    });
  }

  activateOrDeactivateJob(currentJob) {
    if (currentJob != null && currentJob.hasOwnProperty('jobId')) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        action: 'activate/deactivate-job',
        reset: '-',
        showClose: false
      };
      if (!currentJob.isRunning) {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_activate_job`
        )
      } else {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_deactivate_job`
        )
      }
      this.confirmationDialog(dialogConfiguration, currentJob);
    }
  }

  private confirmationDialog(dialogData, currentJob): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: dialogData,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.success) {
        switch (result.action) {
          case 'activate/deactivate-job':
            this.activateDeactivateJob(currentJob);
            break;
        }
      }
    });
  }

  activateDeactivateJob(currentJob) {
    this.jobservice.activeOrDeactivateJob(currentJob).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
          const successMessage = result.data.isRunning ? this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.job_activated1`) : this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_deactivated1`);
          this.snackbarservice.open(successMessage, '', { type: 'success' });
          this.getJobsList(false);
        } else {
          const resultObject = (result && result.hasOwnProperty('message')) ?
            { message: result.message, action: '' } : {
              message: this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.error_Service_not_responding`), action: 'Try Again!'
            };
          this.snackbarservice.open(resultObject.message, resultObject.action, { type: 'error' });
        }
      },
      error => {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    );
  }

  ngOnDestroy() {
    if (WebSocketinit)
      WebSocketinit.close();
    if (this.searchSubscription)
      this.searchSubscription.unsubscribe();
  }

  applyFilter(filterValue: any) {
    this.jobList = JSON.parse(this.filteredJob);
    // filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.jobList = this.jobList.filter(data => {
      const name = data?.jobDefinition?.name.toString().toLowerCase() || ''
      const id = data?.jobId.toString().toLowerCase() || ''
      return name.includes(filterValue) || id.includes(filterValue)
    })
  }

  openSharePanel(job) {
    const dialogRef = this.dialog.open(ShareJobPipelineComponent, {
      width: '600px',
      data: {
        data: job,
        type: 'Job'
      },
      disableClose: true,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '80vw',
      height: 'calc(100vh - 40px)'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
      }
    })
    // this.ShareJobComponent.resetAll();
    // this.sharingPipeline = {
    //   type: 'Job',
    //   data: job
    // };
    // this.sharenav.opened ? this.sharenav.close() : this.sharenav.open();
    // this.ShareJobComponent.getJobPrivilegedata(job);
  }

  vcsPushPullJob(pipelineInfo) {
    const dialogConfiguration = {
      type: 'Job',
      data: pipelineInfo
    };
    this.dialog.open(VcsPushPullComponent, {
      data: dialogConfiguration,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '33rem',
      width: '45%',
      height: 'calc(100vh - 40px)'
    });
  }

  onSelectionChange(event) {
    this.router.navigateByUrl(`/pipelines`);
  }

  navigate(type: string, data?) {
    switch (type) {
      case 'monitor':
        this.router.navigateByUrl(`/jobMonitoring?id=${data.jobId}`);
        break;
      case 'view': this.router.navigateByUrl(`${"/job-editor"}?id=${data.jobId}`);
        break;
      case 'trash': this.router.navigateByUrl(`${"/trash"}?id=Jobs`);
        break;
      case 'overview': this.router.navigateByUrl(`/dashboard/job`);
        break;
      case 'edit':
        this.router.navigateByUrl(`${"/editJob"}?id=${data.jobId}&mode=Edit`)
        break;
      case 'delete':
        this.deleteJob(data.jobId);
        break;
      case 'share':
        this.openSharePanel(data)
      case 'publish':
        this.publishJob(data)
    }
  }

  createJob() {
    this.router.navigateByUrl(`/createJob`);
  }

  actionControl(event) {
    switch (event.action) {
      case 'dbClickRow': this.router.navigateByUrl(`${"/job-editor"}?id=${event.selectedRow.jobId}`);
        break;
      case 'edit': this.editJob(event.data.jobId);
        break;
      case 'delete': this.deleteJob(event.data.jobId);
        break;
      case 'activate': this.activateOrDeactivateJob(event.data);
        break;
      case 'deactivate': this.activateOrDeactivateJob(event.data);
        break;
      case 'share': this.openSharePanel(event.data);
        break;
      case 'trigger': this.openTriggerPanel(event.data);;
        break;
      case 'vcs': this.vcsPushPullJob(event.data);
        break;
      case 'pin': this.pinJob(event.data);
        break;
      case 'monitor': this.router.navigateByUrl(`/jobMonitoring?id=${event.data.jobId}`);
        break;
      case 'clickRow': this.selectedJob = this.selectedJob === event.selectedRow ? null : event.selectedRow;
        break;
      case 'deselectedRow': this.selectedJob = this.selectedJob?.jobId === event?.data?.jobId ? null : this.selectedJob;
        break;
    }
  }

  openTriggerPanel(ev) {
    this.dialog.open(JobTrigggerComponent, {
      width: '70rem',
      data: ev,
      disableClose: true,
      position: { right: '0', top: '0' },
      height: 'calc(100vh - 40px)',
      panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
    });
  }

  editJob(id: string) {
    const dialogRef = this.dialog.open(CreateJobDialogComponent, {
      width: '830px',
      data: { job: id, mode: 'Edit' },
      disableClose: true,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0%', top: '0' },
      minWidth: '33rem',
      height: 'calc(100vh - 40px)'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result.edit) {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.job_update_success`), '', {
          type: 'success'
        });
        this.getJobsList();
      }
    })
  }

  shareActionControl(event) {
    this.sharenav.opened ? this.sharenav.close() : this.sharenav.open();
  }

  vcsActionControl(event) {
    this.pushpullnav.opened ? this.pushpullnav.close() : this.pushpullnav.open();
  }

  closeFilter() {
    window.document.body.click();
  }

  applyFilters() {
    this.jobRunningOwnedControl.setValue([]);
    this.jobRunningRecentControl.setValue([]);
    let resourceControls1 = []
    let resourceControls2 = []
    let resourceControls3 = []
    let resourceControls4 = []
    let resourceControls5 = []
    this.filterData.find((data) => {
      if (data.label === 'Job State') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls1.push(a.key)
          this.jobStatusControl.setValue(resourceControls1)
        })
      } if (data.label === 'Scheduled') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls2.push(a.key)
          this.jobScheduleControl.setValue(resourceControls2)
        })
      }
      if (data.label === 'List Type') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls3.push(a.key)
          this.jobTypeControl.setValue(resourceControls3)
        })
      } if (data.label === 'Recent') {
        data.fields.find((a) => {
          if (a.checked === true && a.key === "owner") {
            resourceControls4.push(a.key)
            this.jobRunningOwnedControl.setValue(resourceControls4)
          } if (a.checked === true && a.key === true) {
            resourceControls5.push(a.key)
            this.jobRunningRecentControl.setValue(resourceControls5)
          }
        })
      }
    })
    this.filterJobListData()
  }

  resetFilter(data) {
    this.jobTypeControl.setValue(data?.jobTypeControl ? JSON.parse(data.jobTypeControl) : []);
    this.jobStatusControl.setValue(data?.jobStatusControl ? JSON.parse(data.jobStatusControl) : []);
    this.jobScheduleControl.setValue(data?.jobScheduleControl ? JSON.parse(data.jobScheduleControl) : []);
    this.jobRunningRecentControl.setValue(data?.jobRunningRecentControl ? JSON.parse(data.jobRunningRecentControl) : []);
    this.jobRunningOwnedControl.setValue(data?.jobRunningOwnedControl ? JSON.parse(data.jobRunningOwnedControl) : []);
    this.filterJobListData();
  }

  resetFilterJob(data) {
    this.filterData.find((data) => {
      data.fields.find((checkData) => {
        checkData.checked = false
      })
    })
    this.jobTypeControl.setValue(data?.jobTypeControl ? JSON.parse(data.jobTypeControl) : []);
    this.jobStatusControl.setValue(data?.jobStatusControl ? JSON.parse(data.jobStatusControl) : []);
    this.jobScheduleControl.setValue(data?.jobScheduleControl ? JSON.parse(data.jobScheduleControl) : []);
    this.jobRunningOwnedControl.setValue(data?.jobRunningOwnedControl ? JSON.parse(data.jobRunningOwnedControl) : []);
    this.jobRunningRecentControl.setValue(data?.jobRunningRecentControl ? JSON.parse(data.jobRunningRecentControl) : []);
    this.filterJobListData();
  }

  filterJobListData() {
    this.jobList = JSON.parse(this.fullJobList)
    if (this.jobTypeControl.value && this.jobTypeControl.value.length) {
      this.jobList = this.jobList.filter(j => j.jobsBaseInfoId && this.jobTypeControl.value.includes(j.jobsBaseInfoId.toString()))
    }
    if (this.jobStatusControl.value && this.jobStatusControl.value?.length) {
      this.jobList = this.jobList.filter(j => j.status && this.jobStatusControl.value.includes(j.status.toString()))
    }
    if (this.jobScheduleControl.value && this.jobScheduleControl.value?.length) {
      this.jobList = this.jobList.filter(j => j._isScheduled && this.jobScheduleControl.value.includes(j._isScheduled.toString()))
    } if (this.jobRunningOwnedControl.value && this.jobRunningOwnedControl.value.length) {
      let userId = sessionStorage.getItem('bvz_userid')
      this.jobList = this.jobList.filter(j => j.createdBy && userId.includes(j.createdBy.toString()))
    } if (this.jobRunningRecentControl && this.jobRunningRecentControl.value.length) {
      this.jobList = this.jobList.filter(j => j.recentVisit && this.jobRunningRecentControl.value.includes(j.recentVisit));
    }
    this.filteredJob = JSON.stringify(this.jobList)
    this.applyFilter(this.filterValue);
    const filter = { jobTypeControl: JSON.stringify(this.jobTypeControl.value), jobStatusControl: JSON.stringify(this.jobStatusControl.value), jobScheduleControl: JSON.stringify(this.jobScheduleControl.value) }
    // this.router.navigate(['/jobs', filter]);
  }
}

@Pipe({
  name: 'jobListFilterData'
})
export class jobListFilterData implements PipeTransform {
  transform(value: any, key, fullJobList): unknown {
    if (key && value) {
      const jobs = fullJobList.filter(j => j[key]?.toString() === value?.toString()) || []
      return jobs?.length || 0;
    }
    else {
      return 0;
    }
  }
}