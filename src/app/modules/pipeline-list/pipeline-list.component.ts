import { Component, HostListener, OnInit, Pipe, PipeTransform, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackBarService } from '../../../app/core/helper/snack-bar.service';
import { PipelineService } from '../service/pipeline.service';
import { ConfirmDialogComponent } from '../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSidenav } from '@angular/material/sidenav';
import { ShareJobPipelineComponent } from '../../shared/components/share-job-pipeline/share-job-pipeline.component';
import { CompActionService } from '../../shared/service/comp-action.service';
import { Subscription } from 'rxjs';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
import { TemplateRef } from '@angular/core';
import { VcsPushPullComponent } from '../../shared/components/vcs-push-pull/vcs-push-pull.component';

@Component({
  selector: 'app-pipeline-list',
  templateUrl: './pipeline-list.component.html',
  styleUrls: ['./pipeline-list.component.css']
})
export class PipelineListComponent implements OnInit {

  loader: boolean = false;
  pipelineList: Array<any> = [];
  orginalPipelineList: string;
  filteredPipeline: string;
  filterValue: string = '';
  pipelineUsers: Array<any> = [];
  sharingPipeline: any;
  vcsPipeline: any;
  selectedPipeline: any;

  @ViewChild(ShareJobPipelineComponent) SharePipelineComponent: ShareJobPipelineComponent;

  tableColumns = []

  pipelineResourceControl = new FormControl([]);
  pipelineRunningStatusControl = new FormControl([]);
  pipelineRunningRecentControl = new FormControl([]);
  pipelineRunningOwnedControl = new FormControl([]);
  pipelineStateControl = new FormControl([]);
  filteredSatate: any[] = [{ key: 'success', label: 'pipelineAllData.sameNames.succeeded' }, { key: 'failed', label: 'pipelineAllData.sameNames.failed' }];
  filteredRunningStatus: any[] = [{ key: 'true', label: 'pipelineAllData.PipelineTopicsComponent.active' }, { key: 'false', label: 'pipelineAllData.sameNames.in_Active' }];
  filterResourceLimit: any[] = [{ key: 'low', label: 'pipelineAllData.sameNames.low' }, { key: 'medium', label: 'pipelineAllData.sameNames.medium' }, { key: 'high', label: 'pipelineAllData.sameNames.high' }];
  recentVisited: any[] = [{ key: true, label: 'Recently Visited' }, { key: 'owner', label: 'Owned By Me' }];

  filterData = [
    {
      label: 'Resource Limit',
      fields: this.filterResourceLimit.map(item => ({
        key: item.key,
        label: item.label,
        checked: false,
      })),
    },
    {
      label: 'Pipeline State',
      fields: this.filteredSatate.map(item => ({
        key: item.key,
        label: item.label,
        checked: false,
      })),
    },
    {
      label: 'Running Status',
      fields: this.filteredRunningStatus.map(item => ({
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
    }
  ]

  @ViewChild('sharenav') sharenav: MatSidenav;
  @ViewChild('pushpullnav') pushpullnav: MatSidenav;

  @ViewChild('jobname') jobname!: TemplateRef<any>;
  @ViewChild('chipList') chipList!: TemplateRef<any>;

  @ViewChild("actionsTemplate") actionsTemplate!: TemplateRef<any>;
  @ViewChild("resourceLimit") resourceLimit!: TemplateRef<any>;

  private searchSubscription: Subscription

  constructor(private router: Router,
    private activeRoute: ActivatedRoute,
    private dialog: MatDialog,
    private _pipelineService: PipelineService,
    private snackbarservice: SnackBarService,
    private compActionService: CompActionService,
    private TranslatePipeService: TranslatePipeService
  ) {
    this.loader = true;
    this._pipelineService.getUserPrivileges().subscribe(result => {
      this.pipelineUsers = result?.userGroups?.users;
      this.getPipelineList();
    })
  }

  ngOnInit(): void {
    this.resetSessionStorage();
    this.searchSubscription = this.compActionService.search.subscribe(data => {
      if (this.filteredPipeline)
        this.applyFilter(data)
    });
  }

  ngAfterViewInit() {
    this.tableColumns = [
      { columnDef: 'pipelineDefinition.name', header: 'Name', template: this.jobname },
      { columnDef: 'isRunning', header: 'Status', template: this.chipList },
      { columnDef: '_createdUser', header: 'Created By' },
      { columnDef: 'resourceLimit', header: 'Resource Limit', template: this.resourceLimit },
      { columnDef: '_actions', header: 'Actions', template: this.actionsTemplate }
    ]
  }

  ngOnDestroy() {
    if (this.searchSubscription)
      this.searchSubscription.unsubscribe();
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

  applyFilter(filterValue: any) {
    this.filterValue = filterValue
    this.pipelineList = JSON.parse(this.filteredPipeline);
    // filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    this.pipelineList = this.pipelineList.filter(data => {
      const name = data?.pipelineDefinition?.name.toString().toLowerCase() || ''
      const id = data?.pipelineId.toString().toLowerCase() || ''
      return name.includes(filterValue) || id.includes(filterValue)
    })
  }

  resetFilter(data) {
    this.pipelineRunningStatusControl.setValue(data?.pipelineRunningStatusControl ? JSON.parse(data?.pipelineRunningStatusControl) : []);
    this.pipelineResourceControl.setValue(data?.pipelineResourceControl ? JSON.parse(data?.pipelineResourceControl) : []);
    this.pipelineStateControl.setValue(data?.pipelineStateControl ? JSON.parse(data?.pipelineStateControl) : []);
    this.pipelineRunningOwnedControl.setValue(data?.pipelineRunningOwnedControl ? JSON.parse(data?.pipelineRunningOwnedControl) : []);
    this.pipelineRunningRecentControl.setValue(data?.pipelineRunningRecentControl ? JSON.parse(data?.pipelineRunningRecentControl) : []);
    this.filterJobListData();
  }

  resetFilterPipeline(data) {
    this.filterData.find((data) => {
      data.fields.find((checkData) => {
        checkData.checked = false
      })
    })
    this.pipelineRunningStatusControl.setValue(data?.pipelineRunningStatusControl ? JSON.parse(data?.pipelineRunningStatusControl) : []);
    this.pipelineResourceControl.setValue(data?.pipelineResourceControl ? JSON.parse(data?.pipelineResourceControl) : []);
    this.pipelineStateControl.setValue(data?.pipelineStateControl ? JSON.parse(data?.pipelineStateControl) : []);
    this.pipelineRunningOwnedControl.setValue(data?.pipelineRunningOwnedControl ? JSON.parse(data?.pipelineRunningOwnedControl) : []);
    this.pipelineRunningRecentControl.setValue(data?.pipelineRunningRecentControl ? JSON.parse(data?.pipelineRunningRecentControl) : []);
    this.filterJobListData();
  }

  filterJob(event) {

  }

  applyFilters() {
    let resourceControls1 = []
    let resourceControls2 = []
    let resourceControls3 = []
    let resourceControls4 = []
    let resourceControls5 = []
    this.pipelineRunningOwnedControl.setValue([])
    this.pipelineRunningRecentControl.setValue([])
    this.filterData.find((data) => {
      if (data.label === 'Resource Limit') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls1.push(a.key)
          this.pipelineResourceControl.setValue(resourceControls1)
        })
      } if (data.label === 'Pipeline State') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls2.push(a.key)
          this.pipelineStateControl.setValue(resourceControls2)
        })
      } if (data.label === 'Running Status') {
        data.fields.find((a) => {
          if (a.checked === true)
            resourceControls3.push(a.key)
          this.pipelineRunningStatusControl.setValue(resourceControls3)
        })
      }
      if (data.label === 'Recent') {
        data.fields.find((a) => {
          if (a.checked === true && a.key === "owner") {
            resourceControls4.push(a.key)
            this.pipelineRunningOwnedControl.setValue(resourceControls4)
          } if (a.checked === true && a.key === true) {
            resourceControls5.push(a.key)
            this.pipelineRunningRecentControl.setValue(resourceControls5)
          }
        })
      }
    })
    this.filterJobListData()
  }

  closeFilter(): void {
    window.document.body.click();
  }

  filterJobListData() {
    this.pipelineList = JSON.parse(this.orginalPipelineList)
    if (this.pipelineRunningStatusControl.value && this.pipelineRunningStatusControl.value.length) {
      this.pipelineList = this.pipelineList.filter(j => this.pipelineRunningStatusControl.value.includes(j.isRunning.toString()))
    }
    if (this.pipelineResourceControl.value && this.pipelineResourceControl.value.length) {
      this.pipelineList = this.pipelineList.filter(j => j.resourceLimit && this.pipelineResourceControl.value.includes(j.resourceLimit.toString()))
    }
    if (this.pipelineStateControl.value && this.pipelineStateControl.value.length) {
      this.pipelineList = this.pipelineList.filter(j => j.pipelineState && this.pipelineStateControl.value.includes(j.pipelineState.toString()))
    }
    if (this.pipelineRunningOwnedControl.value && this.pipelineRunningOwnedControl.value.length) {
      let userId = sessionStorage.getItem('bvz_userid')
      this.pipelineList = this.pipelineList.filter(j => j.createdBy && userId.includes(j.createdBy.toString()))
    }
    if (this.pipelineRunningRecentControl.value && this.pipelineRunningRecentControl.value.length) {
      this.pipelineList = this.pipelineList.filter(j => j.recentVisit && this.pipelineRunningRecentControl.value.includes(j.recentVisit))
    }
    this.filteredPipeline = JSON.stringify(this.pipelineList)
    this.applyFilter(this.filterValue);
    const filter = {
      pipelineRunningStatusControl: JSON.stringify(this.pipelineRunningStatusControl.value),
      pipelineResourceControl: JSON.stringify(this.pipelineResourceControl.value),
      pipelineStateControl: JSON.stringify(this.pipelineStateControl.value)
    }
    // this.router.navigate(['/pipelines', filter]);
  }

  getUserFromId(userId: string = '') {
    const user = this.pipelineUsers?.filter(user => user.id == userId)[0];
    if (user) return user;
    const sessionAuthInfo = JSON.parse(sessionStorage.getItem('bvz_authInfo'));
    const sessionUser = sessionAuthInfo?.user;
    if (sessionUser?.id == userId) {
      return sessionUser;
    }
    return null;
  }

  pinPipeline(ev) {
    const pinnedPipelines: any[] = this.pipelineList?.filter(d => d?.pipelineDefinition?.isPinBy?.length);
    if (ev.pipelineDefinition?.isPinBy?.length > 0) {
      const isPinned = !ev?._isPinned;
      this._pipelineService.pinPipeline(ev.pipelineId, isPinned).subscribe(result => {
        if (result.success) {
          setTimeout(() => {
            this.getPipelineList(false)
          }, 100);
        }
      })
    } else if (pinnedPipelines.length >= 10) {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.pin_limit_reached_Please_remove_an_item_to_pin_a_new_one`), '', { type: 'warning' })
    } else {
      const isPinned = !ev?._isPinned;
      this._pipelineService.pinPipeline(ev.pipelineId, isPinned).subscribe(result => {
        if (result.success) {
          setTimeout(() => {
            this.getPipelineList(false)
          }, 100);
        }
      })
    }
  }

  getPipelineList(isLoader = true) {
    this.loader = isLoader;
    this._pipelineService.getAllPipeline().subscribe(result => {
      this.pipelineList = [];
      if (result && result.success) {
        const pinnedPipelines: any[] = result?.data.filter(d => d?.pipelineDefinition?.isPinBy?.length);
        const unpinnedPipelines: any[] = result?.data.filter(d => !d?.pipelineDefinition?.isPinBy?.length);
        const allPipelines = pinnedPipelines.concat(unpinnedPipelines);
        for (let i = 0; i < allPipelines?.length; i++) {
          const item = allPipelines[i];
          item._createdUser = this.getUserFromId(item?.createdBy)?.fullName?.trim() || '';
          item._updateUser = this.getUserFromId(item?.updatedBy);
          item._lastActivated = this.getUserFromId(item?.lastActionLog?.lastActivatedBy);
          item._lastDeactivated = this.getUserFromId(item?.lastActionLog?.lastDeactivatedBy);
          item._isPinned = item?.pipelineDefinition?.isPinBy?.length ? item?.pipelineDefinition?.isPinBy[0] : '';
          item._actions = [];
          this.pipelineList.push(item)
        }
        this.orginalPipelineList = JSON.stringify(this.pipelineList)
        this.filteredPipeline = JSON.stringify(this.pipelineList)
        if ((this.pipelineRunningStatusControl?.value.length !== 0) || (this.pipelineResourceControl?.value.length !== 0) || (this.pipelineStateControl?.value.length !== 0) || (this.pipelineRunningOwnedControl?.value.length !== 0) || (this.pipelineRunningRecentControl?.value.length !== 0)) {
          this.filterJobListData()
        }
        this.activeRoute.params.subscribe(params => {
          if (params.pipelineRunningStatusControl || params.pipelineResourceControl || params.pipelineStateControl || params.pipelineRunningRecentControl || params.pipelineRunningOwnedControl) {
            this.resetFilter(params);
          }
        })
      } else if (result && result.message) {
        const msg = result?.message || `Oop's unable to get pipelines`;
        this.snackbarservice.open(msg, 'Try Again!', { type: 'error' });
      }
      this.loader = false;
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.oop_unable_to_get_pipelines`), 'Try Again!', { type: 'error' });
      this.loader = false;
    })
  }

  openPushPullPipeline(pipelineInfo) {
    const dialogConfiguration = {
      type: 'Pipeline',
      data: pipelineInfo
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
    })
  }

  vcsActionControl(event) {
    this.pushpullnav.opened ? this.pushpullnav.close() : this.pushpullnav.open();
  }

  createPipeline() {
    this.router.navigateByUrl(`/createPipeline`);
  }

  navigate(type: string, data?) {
    switch (type) {
      case 'monitor':
        this.router.navigateByUrl(`/monitoring?id=${data.pipelineId}`);
        break;
      case 'failure': this.router.navigateByUrl(`/failure?id=${data.pipelineId}`);
        break;
      case 'view': this.router.navigateByUrl(`${"/editor"}?id=${data.pipelineId}`);
        break;
      case 'spc': this.router.navigateByUrl(`/configuration?id=${data.pipelineId}`);
        break;
      case 'trash': this.router.navigateByUrl(`/trash?id=Pipelines`);
        break;
      case 'overview': this.router.navigateByUrl(`/dashboard/pipeline`);
        break;
      case 'edit':
        this.router.navigateByUrl(`${"/editPipeline"}?id=${data.pipelineId}&mode=Edit`)
        break
      case 'delete':
        if (data && data.hasOwnProperty('pipelineId')) {
          let dialogConfiguration = {
            title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
            action: 'delete',
            content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_delete_pipeline`),
            reset: '-',
            showClose: false
          };
          this.confirmationDialog(dialogConfiguration, data);
        }
    }
  }

  actionControl(event) {
    switch (event.action) {
      case 'activate': this.activateOrDeactivatePipeline(event.data);
        break;
      case 'deactivate': this.activateOrDeactivatePipeline(event.data);
        break;
      case 'share': this.openSharePanel(event.data);
        break;
      case 'vcs': this.openPushPullPipeline(event.data);
        break;
      case 'pin': this.pinPipeline(event.data);
        break;
      case 'spc': this.router.navigateByUrl(`/configuration?id=${event.data.pipelineId}`);
        break;
      case 'monitor': this.router.navigateByUrl(`/monitoring?id=${event.data.pipelineId}`);
        break;
      case 'failure': this.router.navigateByUrl(`/failure?id=${event.data.pipelineId}`);
        break;
      case 'dbClickRow': this.router.navigateByUrl(`${"/editor"}?id=${event.selectedRow.pipelineId}`);
        break;
      case 'delete':
        if (event.data && event.data.hasOwnProperty('pipelineId')) {
          let dialogConfiguration = {
            title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
            action: 'delete',
            content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_delete_pipeline`),
            reset: '-',
            showClose: false
          };
          this.confirmationDialog(dialogConfiguration, event.data);
        }
      case 'clickRow': this.selectedPipeline = this.selectedPipeline === event.selectedRow ? null : event.selectedRow;
        break;
      case 'deselectedRow': this.selectedPipeline = this.selectedPipeline?.pipelineId === event?.data?.pipelineId ? null : this.selectedPipeline;
        break;
    }
  }
  onSelectionChange(event) {
    this.router.navigateByUrl(`/jobs`);
  }

  deletePipeline(pipeline) {
    this._pipelineService.deletePipeline(pipeline.pipelineId).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pipeline_deleted`), '', { type: 'success' });
          this.getPipelineList();
          this.selectedPipeline = null
          this.compActionService.resetSearchField(true);
        } else if (result['message']) {
          this.snackbarservice.open(result['message'], 'Privilege revoked!', {
            type: 'error'
          });
        }
      },
      error => {
        if (error && error.error.message) {
          this.snackbarservice.open(error.error.message, 'Try Again!', { type: 'error' });
        } else {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
      }
    );
  }

  shareActionControl(event) {
    this.sharenav.opened ? this.sharenav.close() : this.sharenav.open();
  }

  openSharePanel(pipeline) {
    const dialogRef = this.dialog.open(ShareJobPipelineComponent, {
      width: '600px',
      data: {
        data: pipeline,
        type: 'Pipeline'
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
    // this.SharePipelineComponent.resetAll();
    // this.sharingPipeline = {
    //   type: 'Pipeline',
    //   data: pipeline
    // };
    // this.sharenav.opened ? this.sharenav.close() : this.sharenav.open();
    // this.SharePipelineComponent.getPipelinePrivilegedata(pipeline);
  }

  activateOrDeactivatePipeline(currentPipeline) {
    if (currentPipeline != null && currentPipeline.hasOwnProperty('pipelineId')) {
      let dialogConfiguration = {
        title: 'Confirm',
        action: 'activate/deactivate-pipeline',
        reset: '-',
        showClose: false
      };
      if (currentPipeline.isRunning) {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_deactivate_pipeline`
        )
      } else {
        dialogConfiguration['content'] = this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_activate_pipeline`
        )
      }
      this.confirmationDialog(dialogConfiguration, currentPipeline);
    }
  }

  private confirmationDialog(dialogData, currentPipeline): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.success) {
        switch (result.action) {
          case 'activate/deactivate-pipeline':
            if (currentPipeline.isRunning) {
              this.activateDeactivatePipeline(currentPipeline);
            } else {
              this._pipelineService.getPipelineByActiveLogs(currentPipeline.pipelineId).subscribe(
                res => {
                  let logsReturnFlag = false;
                  if (res && res.hasOwnProperty('success') && res['success']) {
                    JSON.parse(res.data).forEach(log => {
                      if (JSON.parse(log.status).phase.toLowerCase() === 'terminating') {
                        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
                          `pipelineAllData.snackBar.please_Try_Again_Later`), 'Pod(s) in terminating state', { type: 'error' });
                        logsReturnFlag = true;
                        return false;
                      }
                    });
                  }
                  if (logsReturnFlag) {
                    return false;
                  } else {
                    this.activateDeactivatePipeline(currentPipeline);
                  }
                }, error => {
                  this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
                    `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
                    type: 'error'
                  });
                })
            }
            break;
          case 'delete':
            this.deletePipeline(currentPipeline);
            break;
        }
      }
    });
  }

  activateDeactivatePipeline(currentPipeline) {
    this._pipelineService.activeOrDeactivatePipeline(currentPipeline).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success && result.hasOwnProperty('data')) {
          const successMessage = result.data.isRunning ? 'Pipeline activated!' : 'Pipeline deactivated!';
          this.snackbarservice.open(successMessage, '', { type: 'success' });
        } else {
          const resultObject = (result && result.hasOwnProperty('message')) ?
            { message: result.message, action: '' } : { message: 'Error: Service not responding', action: 'Try Again!' };
          this.snackbarservice.open(resultObject.message, resultObject.action, { type: 'error' });
        }
        this.getPipelineList(false);
      },
      error => {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    );
  }
}

@Pipe({
  name: 'pipelineListFilterData'
})
export class PipelineListFilterData implements PipeTransform {
  transform(value: any, key, fullJobList): unknown {
    if (key && value) {
      // const allJobList = JSON.parse(fullJobList);
      const pipelines = fullJobList.filter(j => j[key]?.toString() === value?.toString()) || []
      return pipelines?.length || 0;
    }
    else {
      return 0;
    }
  }
}