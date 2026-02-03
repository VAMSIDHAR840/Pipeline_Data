import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild, destroyPlatform } from '@angular/core';
import cronstrue from "cronstrue";
import { JobsService } from '../../service/jobs.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { MatDialog } from '@angular/material/dialog';
import { DrawerWrapper } from '../../../shared/dialogs/drawer-wrapper/drawer-wrapper.component';
import { DatePipe } from '@angular/common';
import { AppDialogComponent } from '../../settings/modal-dialog/dialog';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-job-details',
  templateUrl: './job-details.component.html',
  styleUrls: ['./job-details.component.css']
})
export class JobDetailsComponent implements OnChanges {
  @Output() targetId: EventEmitter<string> = new EventEmitter();
  @Input('data') data;
  historyList = [];
  originalHistoryList = [];
  historyLoader: boolean = false;
  @Output('action') actionControl: EventEmitter<any> = new EventEmitter<any>();
  expandAll: boolean = false;
  totalConfig = {
    totalCpuUsed: 0,
    totalCpuLimit: 0,
    totalMemoryUsed: 0,
    totalMomoryLimit: 0
  }
  totalConfigSpark = {
    totalCpuUsed: 0,
    totalmemory: 0,
  }
  loaderConfig: boolean = false;
  historyDisplayCount: number = 10;
  sparkConfigData: any
  dockerConfigData: any
  nextTriggerTimeLoader: boolean = false;

  constructor(private _jobService: JobsService,
    public dialog: MatDialog,
    private datePipe: DatePipe,
    private _snackbarService: SnackBarService,
    private route : Router,
    private TranslatePipeService:TranslatePipeService) { }

  ngOnChanges(): void {
    this.historyDisplayCount = 10;
    this.getJobDetails()
    this.getJobHistory()
  }

  showMoreHistory() {
    this.historyDisplayCount += 10;
  }

  getNextTriggerTime() {
    this.nextTriggerTimeLoader = true;
    setTimeout(() => { this.nextTriggerTimeLoader = false }, 0);
  }

  getJobDetails() {
    this.totalConfig = {
      totalCpuUsed: 0,
      totalCpuLimit: 0,
      totalMemoryUsed: 0,
      totalMomoryLimit: 0
    }
    this.totalConfigSpark = {
      totalCpuUsed : 0,
      totalmemory : 0
    }
    this.dockerConfigData = ''
    this.sparkConfigData = ''
    this.loaderConfig = true;
    this._jobService.getJobById(this.data?.jobId).subscribe((result) => {
      if (result.success && result.data) {
        if (result?.data?.dockerConfig) {
          let data = result.data?.dockerConfig
          this.dockerConfigData = data
          this.totalConfig.totalCpuUsed = (parseInt(data?.cpuRequest) * (data?.instances)) / 1000
          this.totalConfig.totalCpuLimit = parseInt(data?.cpuLimit) * (data?.instances) / 1000
          this.totalConfig.totalMemoryUsed = parseInt(data?.memoryRequest) * (data?.instances)
          this.totalConfig.totalMomoryLimit = parseInt(data?.memoryLimit) * (data?.instances)
        }
        if (result?.data?.sparkConfig) {
          let data = result.data?.sparkConfig
          this.sparkConfigData = data
          this.totalConfigSpark.totalCpuUsed = ((parseInt(data?.driverCpu)) + (parseInt(data?.executorCpu)) * (parseInt(data?.numExecutors)))
          this.totalConfigSpark.totalmemory = parseInt(data?.driverMemory) + parseInt(data?.executorMemory) * (data?.numExecutors)
        }
      }
    })
    this.loaderConfig = false
  }

  MovetoMoniterPage(){
    this.route.navigateByUrl(`/jobMonitoring?id=${this.data?.jobId}`)
    // this.route.navigateByUrl(`/jobMonitoring?id=job_17349376811656067`)
  }

  getJobHistory() {
    this.historyList = [];
    this.historyLoader = true;
    this._jobService.getJobHistory(this.data?.jobId).subscribe(
      (result) => {
        this.historyLoader = false;
        if (result.success) {
          this.historyList = result.data.map(data => {
            data.status = data.status === 'Success With Exception' ? 'done1' : data.status
            data.completedAt ? data.completedAt = this.getTimeFormat(data.completedAt) : '';
            data.stoppedAt ? data.stoppedAt = this.getTimeFormat(data.stoppedAt) : '';
            data.startedAt ? data.startedAt = this.getTimeFormat(data.startedAt) : '';
            return data;
          });
          this.originalHistoryList = [...result.data];
        }
      },
      (error) => {
        this.historyLoader = false;
      }
    );
  }

  getTimeFormat(timestamp) {
    const dateStringWithoutGMT = timestamp.replace('[GMT]', '');
    const gmtDate = new Date(dateStringWithoutGMT);
    return this.datePipe.transform(gmtDate, 'medium');
  }

  deleteHistory(job) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: "350px",
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.clear_Job_History`
        ),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_clear_the_job_history`
        ) ,
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.yes`
        ),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.no`
        ),
      },
    })

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'Yes') {
        this.historyLoader = true;
        this._jobService.deleteJobHistory(job.jobId).subscribe((result) => {
          if (result[0].success) {
            this.historyList = [];
            this.originalHistoryList = [];
            this.targetId.emit(job.jobId);
            this._snackbarService.open("History cleared", '', { type: 'success' });
            this.historyLoader = false;
          }
        }, (error) => {
          this.historyLoader = false;
          this._snackbarService.open("Error occured while clearing history", "Please try again", { type: 'error' })
        })
      }
    })
  }

  searchValueChange(value) {
    const searchValue = value.toLowerCase();
    if (searchValue === "") {
      this.historyList = [...this.originalHistoryList];
      return;
    }
    this.historyList = this.originalHistoryList.filter((history) =>{
      if(history.jobStatus === 'Done'){
        history.jobStatus = 'Succeeded'
      }
      return JSON.stringify(history).toLowerCase().includes(searchValue.toLowerCase())
    }
    );
  }

  getCronExpression(expression: string = "") {
    if (expression) {
      return cronstrue.toString(expression);
    }
    return "-";
  }

  actions(data, key) {
    this.actionControl.emit({
      action: key,
      data
    })
  }

  downloadLogs(ev, history) {
    ev.stopPropagation();
    this._jobService.downloadJobPodLogs(history).subscribe(result => {
      this.writeContents(result, history.jobInstanceId, 'text/plain')
    }, err => {
      this._snackbarService.open("Unable to download system logs", "Please try again", { type: 'error' })
    })

  }

  writeContents(content, fileName, contentType) {
    let event = document.createElement("a");
    let orginalData = JSON.stringify(content, null, 2);
    let file = new Blob([orginalData], { type: contentType });
    event.href = URL.createObjectURL(file);
    event.download = fileName?.replace(/ /g, "");
    event.click();
  }

  viewLogs(ev, history) {
    ev.stopPropagation();
    this.openDrawer(
      {
        title: `System Logs - ${this.data.jobDefinition.name}`,
        component: 'podLogs',
        componentData: {
          history
        }
      }
    )
  }

  openDrawer(data) {
    const dialogRef = this.dialog.open(DrawerWrapper, {
      data,
      height: 'calc(100vh - 40px)',
      width: '50vw',
      maxWidth: 'none',
      position: { right: '0', top: '0' },
      panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
    })
    dialogRef.afterClosed().subscribe(result => { })
  }

}
