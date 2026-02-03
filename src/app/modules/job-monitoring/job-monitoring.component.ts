import { AfterViewInit, Component, EventEmitter, HostListener, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { JobsService } from '../service/jobs.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonListTableComponent } from '../../shared/components/common-list-table/common-list-table.component';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import { ConfirmDialogComponent } from '../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { PodLogListComponent } from '../../shared/components/pod-log-list/pod-log-list.component';
import { MonitorServiceService } from '../../shared/components/common-list-table/monitor-service.service';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
import { InstanceLogsComponent } from '../../shared/components/instance-logs/instance-logs.component';

@Component({
  selector: 'app-job-monitoring',
  templateUrl: './job-monitoring.component.html',
  styleUrls: ['./job-monitoring.component.css']
})
export class JobMonitoringComponent implements OnInit , AfterViewInit {
  loader: boolean = false;
  jobId: string;
  job: any;
  monitorSelectedInstance: any;
  jobMonitor: any;
  isDrawerOpen = true;
  navigatorLan: string = ''
  tableColumns = [

    // { columnDef: 'instanceName', header: 'pipelineAllData.JobMonitoringComponent.instance_Name', class: 'font-size-12', style: { width: '19%' } },
    // { columnDef: 'lastProcessTime', header: 'pipelineAllData.sameNames.last_Processed_Time', class: 'text-center font-size-12', style: { width: '13%' }, format: { pipe: 'medium' } },
    // { columnDef: 'minCPUUsage', header: 'pipelineAllData.sameNames.min_CPU', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'maxCpuUsage', header: 'pipelineAllData.sameNames.max_CPU', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'minMemoryUsage', header: 'pipelineAllData.sameNames.min_Memory', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'maxMemoryUsage', header: 'pipelineAllData.sameNames.max_Memory', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'consumedCpu', header: 'pipelineAllData.sameNames.cpu_Utilization', progressBar: 'cpuAllotted', class: 'text-center font-size-12', style: { width: '14%' } },
    // { columnDef: 'consumedMemory', header: 'pipelineAllData.sameNames.memory_Utilization', progressBar: 'memoryAllotted', class: 'text-center font-size-12', style: { width: '14%' } },
    // { columnDef: 'expand', disableSort: true },
  ]
  monitorOptions: string[] = ['Monitor', 'System Logs']
  tableData: any[] = [];
  copied = ''
  expandTable = 'jobInstanceMonitor'
  onMoniter: boolean = true
  onSystemLogs: boolean = false
  selectedTabIndex = 0;
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  @ViewChild(InstanceLogsComponent, { static: false }) InstanceLogsComponent: InstanceLogsComponent;
  @ViewChild(PodLogListComponent, { static: false }) podLogListComponent: PodLogListComponent;
  @ViewChild("progressChangecpu") progressChangecpu!: TemplateRef<any>;
  @ViewChild("progressChangememory") progressChangememory!: TemplateRef<any>;
  @ViewChild('lastProceedTime') lastProceedTime!: TemplateRef<any>
  @Input('componentData') componentData: any = null;
  @Output('closeDrawer') action: EventEmitter<any> = new EventEmitter<any>();

  constructor(private jobService: JobsService,
    private router: Router,
    private snackBarService: SnackBarService,
    private monitorDataService: MonitorServiceService,
    public dialog: MatDialog,
    private route: ActivatedRoute,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    this.navigatorLan = navigator.language
    if (this.componentData) {
      this.jobId = this.componentData.jobId;
    } else {
      this.jobId = this.route.snapshot.queryParams['id'];
    }
    this.getJobById(this.jobId);
    this.refreshData();
    // this.monitorDataService.getSelectedJobInstance.subscribe(result => {
    //   this.monitorSelectedInstance = result;
    // })
  }

  ngAfterViewInit() {
    this.tableColumns = [
      { columnDef: 'instanceName', header: 'Instance Name' ,  style: { width: '19%' } },
      { columnDef: 'lastProcessTime', header: 'Last Processed Time' ,  style: { width: '13%' } , template: this.lastProceedTime },
      { columnDef: 'minCpuUsage', header: 'Min CPU Usage' ,  style: { width: '10%' } },
      { columnDef: 'maxCpuUsage', header: 'Max CPU Usage' ,  style: { width: '10%' } },
      { columnDef: 'minMemoryUsage', header: 'Min Memory Usage' ,  style: { width: '10%' } },
      { columnDef: 'maxMemoryUsage', header: 'Max Memory Usage' ,  style: { width: '10%' } },
      { columnDef: 'consumedCpu', header: 'CPU Utilization', template: this.progressChangecpu ,  style: { width: '14%' } },
      { columnDef: 'consumedMemory', header: 'Memory Utilization' , template: this.progressChangememory ,  style: { width: '14%' } },
    ]
  }


  onSelectionChange(event) {
    if (event === 'Moniter') {
      this.onSystemLogs = false
      this.onMoniter = true
      this.router.navigateByUrl(`/jobMonitoring?id=${this.jobId}`)
    } else {
      this.onMoniter = false
      this.onSystemLogs = true
    }
  }

  closeDrawer() {
    this.action.emit({ action: true })
  }
  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
    this.monitorDataService.setDrawerState(true);
  }
  copyValues(text) {
    navigator.clipboard.writeText(text).then(
      () => {
        this.copied = text;
        setTimeout(() => {
          this.copied = '';
        }, 500);
      },
      err => {
        console.error('Failed to copy text: ', err);
      }
    );
  }

  getJobById(id) {
    this.jobService.getJobById(id).subscribe(result => {
      if (result && result.success) {
        this.job = result.data;
      }
    })
  }

  getJobMonitoring(id) {
    this.loader = true;
    this.jobService.getJobMonitoringLogs(id).subscribe(result => {
      if (result && result.success) {
        this.jobMonitor = result.data
        this.tableData = this.jobMonitor.instanceMonitor || []
        // this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
      } else {
        this.snackBarService.open(result.message, '', { type: 'error' })
      }
      this.loader = false;
    })
  }

  navigate(type: string = '') {
    let path: string = "";
    let requireID: boolean = true;
    switch (type) {
      case "edit": {
        path = "/job-editor";
        break;
      }
    }
    if (requireID) {
      path += `?id=${this.jobId}`;
    }
    this.router.navigateByUrl(path);
  }

  actionControl(event) {
    if (event) {
      this.monitorDataService.getDrawerState.subscribe(isBool => {
        if (!isBool) {
          this.monitorDataService.setSelectedJobInstance(event.selectedRow);
          this.InstanceLogsComponent?.getJobInstanceMonitoring(event.selectedRow.hostName, 'jobInstanceMonitor');
        }
      })
    }if(event.action === 'expandedRow'){
      this.monitorDataService.getSelectedJobInstance.subscribe(result => {
        this.monitorSelectedInstance = result;
      })
    }if(event.action === "collapseRow"){
      this.monitorSelectedInstance = null
    }
  }

  clearMetricsData() {
    const data = {
      title: 'Confirm',
      content: this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.dialogConfig.do_you_want_to_clear_data`
      ),
      action: 'clear-data'
    };
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: data,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.success && result.action === 'clear-data') {
        this.jobService.clearMetricsData(this.jobId).subscribe(result => {
          if (result.success) {
            this.getJobMonitoring(this.jobId);
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              result.message), '', {
              type: 'success'
            });
          } else if (!(result.success)) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.data_is_already_cleared`), '', {
              type: 'warning'
            });
          }
        }, err => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            result.message), "Try Again!", {
            type: "error",
          });
        })
      }
    })
  }

  applyFilter(filterValue: string) {
    if(filterValue !== ''){
      this.tableData = this.jobMonitor.instanceMonitor.filter((user) =>
        user?.instanceName.toString().toLocaleLowerCase().includes(filterValue.toLocaleLowerCase())
    );
    } else {
      this.tableData = [...this.jobMonitor.instanceMonitor];
    }
    // this.commonListTableComponent.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onTabChanged(event) {
    this.selectedTabIndex = this.monitorOptions.findIndex(option => option === event);
    this.refreshData();
  }
  
  goBack(){
    this.router.navigateByUrl('/jobs')
  }

  onSelectPodComp() {
    const podData = { name: this.job.jobDefinition.name, id: this.job.jobId }
    setTimeout(() => {
    this.podLogListComponent?.getPodNames(podData, true);
    }, 300);
  }

  refreshData() {
    if (this.selectedTabIndex === 0) {
      this.getJobMonitoring(this.jobId);
    } else {
      this.onSelectPodComp();
    }
  }
}
