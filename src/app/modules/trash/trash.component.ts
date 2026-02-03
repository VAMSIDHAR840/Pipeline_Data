import { Component, HostListener, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import { SnackBarService } from "../../core/helper/snack-bar.service";
import { TrashService } from "../service/trash.service";
import { AppDialogComponent } from "../settings/modal-dialog/dialog";
import { CommonListTableComponent } from "../../shared/components/common-list-table/common-list-table.component";
import { CompActionService } from "../../shared/service/comp-action.service";
import { Subscription } from "rxjs";
import { TranslatePipeService } from "../../core/services/translate-service/translate-pipe.service";
@Component({
  selector: "app-trash",
  templateUrl: "./trash.component.html",
  styleUrls: ["./trash.component.css"],
})
export class TrashComponent implements OnInit {
  loaderPipeline: boolean = false;
  loaderJob: boolean = false;
  selectedType = 'Jobs';
  pipelineCopyData: string;
  jobCopyData: string;
  navigatorLan: string = ''
  pipelineColumns = []

  jobColumns = []

  pipelineList: any[] = [];
  jobList: any[] = [];

  jobTypeImgs = {
    jobBaseInfo_16717008130934126: 'assets/images/task-icons/spark_type.svg',
    jobBaseInfo_16782812567607773: 'assets/images/task-icons/pySpark_type.svg',
    jobBaseInfo_17077216047007367: 'assets/images/task-icons/script_type.svg',
    jobBaseInfo_16812925520744926: 'assets/images/task-icons/python.svg'
  }

  @ViewChild('jobPipelineActions') jobPipelineActions: TemplateRef<any>;
  @ViewChild('jobPipelineCreatedDate') jobPipelineCreatedDate: TemplateRef<any>;
  @ViewChild('trashJobName') trashJobName: TemplateRef<any>;
  @ViewChild('trashPipelineName') trashPipelineName: TemplateRef<any>;
  @ViewChild('jobType') jobType: TemplateRef<any>;

  private searchSubscription: Subscription
  private routeSubscription: Subscription

  @ViewChild(MatPaginator, { static: false }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort: MatSort;
  @ViewChild(MatSort, { static: false }) set matSort(ms: MatSort) {
    this.sort = ms;
  }

  constructor(
    private _trashService: TrashService,
    private router: Router,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private _snackbarService: SnackBarService,
    private compActionService: CompActionService,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
    this.navigatorLan = navigator.language;
    this.route.queryParams.subscribe((params) => {
      if (params.id) {
        this.selectedType = params.id;
      }
    })
  }

  refreshData() {
    this.getTrashPipeline();
    this.getTrashJob();
  }

  navigateTo(event){
    if(event === 'Jobs'){
       this.router.navigateByUrl('/createJob')
    }else if(event === 'Pipelines'){
      this.router.navigateByUrl('/createPipeline')
    }
  }

  moveBack(event){
    if(event === 'Jobs'){
      this.router.navigateByUrl('/jobs')
   }else if(event === 'Pipelines'){
     this.router.navigateByUrl('/pipelines')
   }
  }

  ngAfterViewInit() {
    this.pipelineColumns = [
      { columnDef: 'pipelineDefinition.name', header: 'Name', style: { 'font-weight': 'bold' } , template:this.trashPipelineName },
      { columnDef: 'resourceLimit', header: 'Resource Limit' },
      { columnDef: 'createdOn', header: 'Created On', template: this.jobPipelineCreatedDate },
      { columnDef: 'actions', header: 'Actions', template: this.jobPipelineActions },
    ]
    this.jobColumns = [
      { columnDef: 'jobDefinition.name', header: 'Name', style: { 'font-weight': 'bold' } ,template: this.trashJobName },
      { columnDef: 'imagePath', header: 'Type', template: this.jobType },
      { columnDef: 'createdOn', header: 'Created On', template: this.jobPipelineCreatedDate },
      { columnDef: 'actions', header: 'Actions', template: this.jobPipelineActions }
    ]
    this.refreshData();

  }

  onTabChanged(event) {
    this.selectedType = event
    this.router.navigateByUrl(`/trash?id=${this.selectedType}`);
    if (this.jobCopyData) {
      this.jobList = JSON.parse(this.jobCopyData)
    }
    if (this.pipelineCopyData) {
      this.pipelineList = JSON.parse(this.pipelineCopyData)
    }
  }

  ngOnDestroy() {
    if (this.searchSubscription)
      this.searchSubscription.unsubscribe();
    if (this.routeSubscription)
      this.routeSubscription.unsubscribe();
  }

  getTrashPipeline() {
    this.loaderPipeline = true;
    this.pipelineList = [];
    this._trashService.getTrashPipleines().subscribe((result) => {
      if (result.success && result.data.length) {
        this.pipelineList = result.data
        this.pipelineList.sort((a, b) => {
          return (a.createdOn > b.createdOn ? -1 : 1);
        })
        this.pipelineCopyData = JSON.stringify(this.pipelineList)
      } else {
      }
      this.loaderPipeline = false;
    });
  }

  getTrashJob() {
    this.loaderJob = true;
    this.jobList = [];
    this._trashService.getTrashJobs().subscribe((result) => {
      if (result.success && result.data.length) {
        this.jobList = result.data;
        this.jobList.sort((a, b) => {
          return (a.createdOn > b.createdOn ? -1 : 1);
        })
        this.jobCopyData = JSON.stringify(this.jobList)
      } else {
      }
      this.loaderJob = false;
    });
  }

  applyFilter(data) {
    // console.log(data);

    if (this.pipelineCopyData && this.selectedType === 'Pipelines') {
      this.pipelineList = JSON.parse(this.pipelineCopyData)
      this.pipelineList = this.pipelineList.filter(item => JSON.stringify(item).toLowerCase().includes(data.trim().toLowerCase()))
    }
    if (this.jobCopyData && this.selectedType === 'Jobs') {
      this.jobList = JSON.parse(this.jobCopyData)
      this.jobList = this.jobList.filter(item => JSON.stringify(item).toLowerCase().includes(data.trim().toLowerCase()))
    }
  }

  conformationDialog(data, content, tab) {
    const deleteDialog = this.dialog.open(AppDialogComponent, {
      width: "350px",
      data: content,
      disableClose: true,
    });
    deleteDialog.afterClosed().subscribe((result) => {
      if (result === this.TranslatePipeService.BDBtranslateService(`pipelineAllData.headers.yes`)) {
        if (content.action === 'delete') {
          const confirmDialog = this.dialog.open(AppDialogComponent, {
            width: "350px",
            data: {
              header: this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.headers.delete1`) + ` ${tab} ` + this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.headers.confirmation`),
              body: this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.headers.selected`) + ` ${tab.toLowerCase()} ` + this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.headers.will_be_deleted_forever`),
              optionPositive: this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.headers.delete_Anyway`),
              optionNegative: this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.headers.cancel`),
            },
            disableClose: true,
          });
          confirmDialog.afterClosed().subscribe((result) => {
            if (result === this.TranslatePipeService.BDBtranslateService(`pipelineAllData.headers.delete_Anyway`)) {
              if (tab === 'Pipeline') {
                this.deletePipeline(data);
              } else if (tab === 'Job') {
                this.deleteJob(data);
              }
              this.compActionService.resetSearchField(true);
            }
          });
        } else {
          if (tab === 'Pipeline') {
            this.recoverPipeline(data);
          } else if (tab === 'Job') {
            this.recoverJob(data);
          }
        }
      }
    });
  }

  deletePipeline(pipeline) {
    this._trashService.deletePipeline(pipeline.pipelineId).subscribe((result) => {
      if (result.success) {
        this._snackbarService.open("Permanently deleted the pipeline", "", { type: "success" });
        this.getTrashPipeline();
      } else {
        this.failureDialog();
      }
    });
  }

  deleteJob(job) {
    this._trashService.deleteJob(job.jobId).subscribe((result) => {
      if (result.success) {
        this._snackbarService.open("Permanently deleted the job", "", { type: "success" });
        this.getTrashJob();
      } else {
        this.failureDialog();
      }
    });
  }

  recoverPipeline(pipeline) {
    this._trashService.recoverPipeline(pipeline.pipelineId).subscribe((result) => {
      if (result.success) {
        this._snackbarService.open("Restored the pipeline", "", { type: "success" });
        this.getTrashPipeline();
      } else {
        this.failureDialog();
      }
    });
  }

  recoverJob(job) {
    this._trashService.recoverJob(job.jobId).subscribe((result) => {
      if (result.success) {
        this._snackbarService.open("Restored the Job", "", { type: "success" });
        this.getTrashJob();
      } else {
        this.failureDialog();
      }
    });
  }

  failureDialog() {
    this._snackbarService.open("Something went wrong. Please try again.", "", {
      type: "error",
    });
  }

  actionControl(action, data) {
    const type = this.selectedType === 'Jobs' ? 'Job' : 'Pipeline';
    switch (action) {
      case 'delete':
        const deleteData = {
          header: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.delete1`) + ` ${type}`,
          body: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.do_you_want_to_permanently_delete_this`) + ` ${type.toLowerCase()}?`,
          optionPositive: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.yes`),
          optionNegative: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.no`),
          action: "delete",
        }
        this.conformationDialog(data, deleteData, type)
        break;
      case 'restore':
        const restoreData = {
          header: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.recover`) + ` ${type}`,
          body: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.do_you_want_to_restore_this`) + ` ${type.toLowerCase()}?`,
          optionPositive: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.yes`),
          optionNegative: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.no`),
          action: "restore",
        }
        this.conformationDialog(data, restoreData, type)
        break
    }
  }

}
