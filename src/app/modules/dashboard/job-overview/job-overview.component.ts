import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { CommonListTableComponent } from '../../../shared/components/common-list-table/common-list-table.component';
import { JobsService } from '../../service/jobs.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { DatePipe } from '@angular/common';
import { MatTableDataSource } from '@angular/material/table';
import { DashboardDataService } from '../dashboard-data.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
import { color } from 'html2canvas/dist/types/css/types/color';
import { style } from '@angular/animations';

@Component({
  selector: 'app-job-overview',
  templateUrl: './job-overview.component.html',
  styleUrls: ['./job-overview.component.css']
})
export class JobOverviewComponent implements OnInit, OnDestroy {

  private refreshSubscription: Subscription;
  private dateFilterSubscription: Subscription;
  jobList: any[] = []
  jobStatusList: any[] = []
  jobTypeList: any[] = []
  tableData1: any[] = [];
  orginalData1: string;
  jobTypeArr: { key: string, value: string }[] = [{ key: 'status', value: 'pipelineAllData.jobs.type1' }, { key: 'type', value: 'pipelineAllData.jobs.type2' }]
  tableColumns1 = []

  fromDate: FormControl = new FormControl('');
  toDate: FormControl = new FormControl('');
  
  jobListBoard = {
    running: [],
    failed: [],
    interrupted: [],
    done: [],
    statusOthers: 0,
    script_exc: [],
    spark: [],
    pyspark: [],
    python: [],
    typeOthers: 0,
    total: 0,
    scheduled: [],
    isOnDemand: [],
  };

  jobStatus = [
    { key: 'running', color: 'primary', colorCode: '#007bff', value: 'pipelineAllData.sameNames.running', icon: 'pause_circle_filled', type: 'status' },
    { key: 'done', color: 'success', colorCode: '#28a745', value: 'pipelineAllData.sameNames.succeeded', icon: 'check_circle', type: 'status' },
    { key: 'interrupted', color: 'warning', colorCode: '#ffc107', value: 'pipelineAllData.sameNames.interrupted', icon: 'info', type: 'status' },
    { key: 'failed', color: 'danger', colorCode: '#dc3545', value: 'pipelineAllData.sameNames.failed', icon: 'cancel', type: 'status' },

    { key: 'script_exc', color: 'secondary', colorCode: '#383e44', value: 'pipelineAllData.sameNames.script_Executor' , icon: 'code' , type: 'type' },
    { key: 'spark', color: 'danger', colorCode: '#e25a1c', value: 'pipelineAllData.sameNames.spark', img: 'assets/images/dashboard/spark.svg', type: 'type' },
    { key: 'pyspark', color: 'warning', colorCode: '#f8c73d', value: 'pipelineAllData.sameNames.py_Spark', img: 'assets/images/dashboard/pyspark.svg', type: 'type' },
    { key: 'python', color: 'primary', colorCode: '#4d78bc', value: 'pipelineAllData.sameNames.python', img: 'assets/images/dashboard/python.svg', type: 'type' },

    { key: 'scheduled', color: 'primary', colorCode: '', value: 'Scheduled', icon: 'access_time', type: 'other' },
    { key: 'isOnDemand', color: 'warning', colorCode: '', value: 'On Demand', img: 'assets/images/dashboard/python.svg', type: 'other' }
  ]
  donutChartData1: any[] = []
  donutChartData2: any[] = []

  donutProperties = { width: 300, height: 230, outerRadius: 20, innerRadius: 55 }
  lineProperties = { width: 600, height: 230 }

  lineChartDataProperties1 = { colors: [], types: [], id: 'chart1' }
  lineChartDataProperties2 = { colors: [], types: [], id: 'chart2' }

  loader1: boolean = false;
  selected: any;

  @ViewChild('table1', { static: false }) commonListTableComponent1: CommonListTableComponent;
  @ViewChild("actionsTemplate") actionsTemplate!: TemplateRef<any>;
  @ViewChild('jobOverviewName') jobOverviewName!:TemplateRef<any>

  constructor(
    private jobService: JobsService,
    private snackbarservice: SnackBarService,
    private datePipe: DatePipe,
    private dashboardService: DashboardDataService,
    private router: Router,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
    this.getJobList();
    this.refreshSubscription = this.dashboardService.refreshNode.subscribe(result => {
      if (result) { this.getJobList(); }
    });
    this.dateFilterSubscription = this.dashboardService.dateFilter.subscribe(result => {
      if (result && result.type === 'Job') {
        this.fromDate.setValue(result.from);
        this.toDate.setValue(result.to);
        this.setJobStatusData()
        this.setJobTypeData()
      }
    })
  }

  navigate(){
    this.router.navigateByUrl('/jobs');
  }

  CreateJob(){
    this.router.navigateByUrl('/createJob')
  }

  ngAfterViewInit() {
    this.tableColumns1 = [
      { columnDef: 'jobDefinition.name', header: 'Name', style: { width: '25%'} , template:this.jobOverviewName },
      { columnDef: 'createdOn', header: 'CreatedOn', style: { width: '25%' } },
      { columnDef: '_actions', header: 'Actions', style:{width:'25%'}, template: this.actionsTemplate }
    ]
  }
  onSelectionChange(event) {
    this.router.navigateByUrl(`/dashboard/pipeline`);
  }
  onDateChange() {
    const filterData = { type: 'Job', from: this.fromDate.value, to: this.toDate.value }
    this.dashboardService.setDateFilter(filterData);
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription)
      this.refreshSubscription.unsubscribe()
    if (this.dateFilterSubscription)
      this.dateFilterSubscription.unsubscribe()
  }

  formatDate(timestamp: string): string {
    if (timestamp) {
      timestamp = timestamp.replace(/ *\[[^)]*\] */g, "");
      return this.datePipe.transform(timestamp, 'yyyy-MM-dd');
    }
  }

  getJobList() {
    this.jobList = [];
    this.loader1 = true;
    this.jobService.getAllJob().subscribe(result => {
      if (result.data && result.data.length) {
        let minDate;
        for (let i = 0; i < result.data.length; i++) {
          const element = result.data[i];
          if (element.status === 'Done') {
            element.status = 'Succeeded'
          }
          element['createdOn'] = this.formatDate(element?.createdOn);
          if (element.createdOn && (!minDate || element.createdOn < minDate)) {
            minDate = element.createdOn;
          }
          this.jobList.push(element)
        }

        this.jobStatusList = [...this.jobList];
        this.jobTypeList = [...this.jobList];

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        this.fromDate.setValue(minDate)
        this.toDate.setValue(formattedDate)

        this.jobListBoard.total = this.jobList.length || 0;

        this.jobListBoard.scheduled = this.jobList.filter(j => j.isScheduled) || [];
        this.jobListBoard.isOnDemand = this.jobList.filter(j => j.isOnDemand) || [];

        const filterData = { type: 'Job', from: this.fromDate.value, to: this.toDate.value }
        this.dashboardService.setDateFilter(filterData)
        this.setJobStatusData()
        this.setJobTypeData()
        // this.onDateChange('Job');

        this.selectFilter(this.jobStatus[0].key);
      } else {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.no_jobs_found`), "Try Again!", { type: "error", });
      }
      this.loader1 = false;
    }, (error) => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.get_Job_service_is_failing`), "Try Again!", { type: "error", });
      this.loader1 = false;
    });
  }

  setJobStatusData() {
    this.jobListBoard.done = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.status === "Succeeded") || [];
    this.jobListBoard.interrupted = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.status === "Interrupted") || [];
    this.jobListBoard.failed = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.status === "Failed") || [];
    this.jobListBoard.running = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.status === "Running") || [];
    const total = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value)?.length;
    this.jobListBoard.statusOthers = total - (this.jobListBoard.done.length + this.jobListBoard.interrupted.length + this.jobListBoard.failed.length + this.jobListBoard.running.length);
    this.donutChartData1 = [
      { key: 'Succeeded', value: this.jobListBoard.done.length, color: '#28a745' },
      { key: 'Interrupted', value: this.jobListBoard.interrupted.length, color: '#ffc107' },
      { key: 'Failed', value: this.jobListBoard.failed.length, color: '#dc3545' },
      { key: 'Running', value: this.jobListBoard.running.length, color: '#007bff' },
      { key: 'Others', value: this.jobListBoard.statusOthers, color: 'gray' }
    ]
    this.selectFilter(this.selected?.key)
  }

  setJobTypeData() {
    this.jobListBoard.pyspark = this.jobTypeList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.jobsBaseInfoId === "jobBaseInfo_16782812567607773") || [];
    this.jobListBoard.script_exc = this.jobTypeList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.jobsBaseInfoId === "jobBaseInfo_17077216047007367") || [];
    this.jobListBoard.spark = this.jobTypeList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.jobsBaseInfoId === "jobBaseInfo_16717008130934126") || [];
    this.jobListBoard.python = this.jobTypeList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value && j.jobsBaseInfoId === "jobBaseInfo_16812925520744926") || [];
    const total = this.jobStatusList.filter(j => j.createdOn >= this.fromDate.value && j.createdOn <= this.toDate.value)?.length;
    this.jobListBoard.typeOthers = total - (this.jobListBoard.pyspark.length + this.jobListBoard.script_exc.length + this.jobListBoard.spark.length + this.jobListBoard.python.length);
    this.donutChartData2 = [
      { key: 'Py Spark', value: this.jobListBoard.pyspark.length, color: '#f8c73d' },
      { key: 'Script Executor', value: this.jobListBoard.script_exc.length, color: '#383e44' },
      { key: 'Spark', value: this.jobListBoard.spark.length, color: '#e25a1c' },
      { key: 'Python', value: this.jobListBoard.python.length, color: '#4d78bc' },
      { key: 'Others', value: this.jobListBoard.typeOthers, color: 'gray' }
    ]
    this.selectFilter(this.selected?.key)
  }


  applyFilter(event){
    const data = JSON.parse(this.orginalData1);
    this.tableData1 = data.filter(i=>i.jobDefinition.name.includes(event))
  }
  
  selectFilter(key) {
    this.selected = this.jobStatus.find(i => i.key === key)
    this.tableData1 = this.jobListBoard[key];
    this.orginalData1 = JSON.stringify(this.tableData1);
    this.jobListBoard.total = this.jobListBoard.done.length + this.jobListBoard.interrupted.length + this.jobListBoard.failed.length + this.jobListBoard.running.length + this.jobListBoard.statusOthers

  }

  // actionControl(event) {
  //   if (event.action === 'view') {
  //     this.router.navigateByUrl(`/job-editor?id=${event.data.jobId}`)
  //   } if (event.action === 'monitor') {
  //     this.router.navigateByUrl(`/jobMonitoring?id=${event.data.jobId}`)
  //   }
  // }
  actionControl(type,data) {
    if (type === 'view') {
      this.router.navigateByUrl(`/job-editor?id=${data.jobId}`)
    } if (type === 'monitor') {
      this.router.navigateByUrl(`/jobMonitoring?id=${data.jobId}`)
    }
  }

}
