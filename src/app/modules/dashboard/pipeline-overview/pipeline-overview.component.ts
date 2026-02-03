import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PipelineService } from '../../service/pipeline.service';
import { DatePipe } from '@angular/common';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { MatTableDataSource } from '@angular/material/table';
import { CommonListTableComponent } from '../../../shared/components/common-list-table/common-list-table.component';
import { DashboardDataService } from '../dashboard-data.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-pipeline-overview',
  templateUrl: './pipeline-overview.component.html',
  styleUrls: ['./pipeline-overview.component.css']
})
export class PipelineOverviewComponent implements OnInit, OnDestroy {

  private refreshSubscription: Subscription;
  private dateFilterSubscription: Subscription;
  pipelineList: any[] = []
  pipelineStatusList: any[] = []
  pipelineTypeList: any[] = []
  pipelineResourceList: any[] = []

  tableData: any[] = [];
  orginalData: string;
  
  
  pipelineTypeArr : { key: string, value: string }[] = [{ key: 'status', value:'pipelineAllData.jobs.type1' },
     { key: 'resource', value: 'pipelineAllData.pipeline.resource' }]
  @ViewChild("actionsTemplate") actionsTemplate!: TemplateRef<any>;
  @ViewChild('pipelineOverviewName') pipelineOverviewName:TemplateRef<any>
  tableColumns = [
    
  ]

  fromDate: FormControl = new FormControl('');
  toDate: FormControl = new FormControl('');

  pipelineListBoard = {
    success: [],
    running: [],
    ignored: [],
    failed: [],
    statusOthers: 0,
    low: [],
    medium: [],
    high: [],
    typeOthers: 0,
    total: 0
  };

  pipelineStatus = [
    { key: 'running', color: 'primary', colorCode: '#1E88E5', value: 'pipelineAllData.sameNames.running', icon: 'pause_circle_filled', type: 'status' },
    { key: 'success', color: 'success', colorCode: '#28a745', value: 'pipelineAllData.sameNames.succeeded', icon: 'check_circle', type: 'status' },
    { key: 'ignored', color: 'warning', colorCode: '#ffc107', value: 'pipelineAllData.sameNames.ignored', icon: 'not_interested', type: 'status' },
    { key: 'failed', color: 'danger', colorCode: '#dc3545', value: 'pipelineAllData.sameNames.failed', icon: 'cancel', type: 'status' },
    { key: 'low', color: 'success', colorCode: '#28a745', value: 'pipelineAllData.sameNames.low', icon: 'keyboard_arrow_down', type: 'resource' },
    { key: 'medium', color: 'warning', colorCode: '#ffc107', value: 'pipelineAllData.sameNames.medium', icon: 'drag_handle', type: 'resource' },
    { key: 'high', color: 'danger', colorCode: '#dc3545', value: 'pipelineAllData.sameNames.high', icon: 'keyboard_arrow_up', type: 'resource' },
  ]
  donutChartData1: any[] = []
  donutChartData2: any[] = []

  donutProperties = { width: 300, height: 230, outerRadius: 20, innerRadius: 55 }

  loader: boolean = false;
  selected: any ={};

  @ViewChild(CommonListTableComponent) commonListTableComponent: CommonListTableComponent;

  constructor(private pipelineService: PipelineService,
    private snackbarservice: SnackBarService,
    private dashboardService: DashboardDataService,
    private datePipe: DatePipe,
    private router: Router,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngAfterViewInit() {
    this.tableColumns= [
    { columnDef: 'pipelineDefinition.name', header: 'Name', class : 'text-left' , style: { width: '25%' } , template:this.pipelineOverviewName },
    { columnDef: 'createdOn', header: 'CreatedOn', class: 'text-center', style: { width: '25%' }, format: { pipe: 'mediumDate' } },
    { columnDef: '_actions', header: 'Actions', class: 'text-center', style: { width: '25%' },  template: this.actionsTemplate }
    ]
  }

  ngOnInit(): void {
    this.getPipelineList()
    this.refreshSubscription = this.dashboardService.refreshNode.subscribe(result => {
      if (result) { this.getPipelineList(); }
    });

    this.dateFilterSubscription = this.dashboardService.dateFilter.subscribe(result => {
      if (result && result.type === 'Pipeline') {
        this.fromDate.setValue(result.from);
        this.toDate.setValue(result.to);
        this.setPipelineStatusData()
        this.setPipelineResourceData()
      }
    })
  }

  onSelectionChange(event) {
    this.router.navigateByUrl(`/dashboard/job`);
  }
  ngOnDestroy(): void {
    if (this.refreshSubscription)
      this.refreshSubscription.unsubscribe();
    if (this.dateFilterSubscription)
      this.dateFilterSubscription.unsubscribe();
  }

  formatDate(timestamp: string): string {
    if (timestamp) {
      timestamp = timestamp.replace(/ *\[[^)]*\] */g, "");
      return this.datePipe.transform(timestamp, 'yyyy-MM-dd');
    }
  }

  getPipelineList() {
    this.loader = true
    this.pipelineList = [];
    this.pipelineService.getAllPipeline().subscribe(result => {
      if (result.success && result.data?.length) {
        let minDate;
        for (let i = 0; i < result.data.length; i++) {
          const element = result.data[i];
          const actions = ['view', 'monitor']
          element['actions'] = actions
          element['createdOn'] = element.createdOn ? this.formatDate(element.createdOn) : '';
          if (element.createdOn && (!minDate || element.createdOn < minDate)) {
            minDate = element.createdOn;
          }
          this.pipelineList.push(element)
        }

        this.pipelineStatusList = [...this.pipelineList];
        this.pipelineResourceList = [...this.pipelineList];

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`

        this.fromDate.setValue(minDate)
        this.toDate.setValue(formattedDate)

        this.pipelineListBoard.total = this.pipelineList.length || 0;

        const filterData = { type: 'Pipeline', from: this.fromDate.value, to: this.toDate.value }
        this.dashboardService.setDateFilter(filterData)
        this.setPipelineStatusData()
        this.setPipelineResourceData()

        this.selectFilter(this.pipelineStatus[0].key);
      } else {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.no_Pipelines_found`), "Try Again!", { type: "error", });
      }
      this.loader = false;
    }, (error) => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.get_pipeline_service_is_failing`), "Try Again!", { type: "error", });
      this.loader = false;
    });
  }
  navigate(){
    this.router.navigateByUrl('/pipelines');
  }

  CreatePipeline(){
    this.router.navigateByUrl('/createPipeline')
  }

  setPipelineStatusData() {
    this.pipelineListBoard.failed = this.pipelineStatusList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.pipelineState === "failed" && !p.isRunning) || [];
    this.pipelineListBoard.ignored = this.pipelineStatusList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.pipelineState === "ignored" && !p.isRunning) || [];
    this.pipelineListBoard.success = this.pipelineStatusList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.pipelineState === "success" && !p.isRunning) || [];
    this.pipelineListBoard.running = this.pipelineStatusList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.isRunning) || [];

    const total = this.pipelineStatusList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value)?.length;
    this.pipelineListBoard.statusOthers = total - (this.pipelineListBoard.success.length + this.pipelineListBoard.failed.length + this.pipelineListBoard.running.length + this.pipelineListBoard.ignored.length);
    // #007bff 
    this.donutChartData1 = [
      { key: 'Succeeded', value: this.pipelineListBoard.success.length, color: '#28a745' },
      { key: 'Ignored', value: this.pipelineListBoard.ignored.length, color: '#ffc107' },
      { key: 'Failed', value: this.pipelineListBoard.failed.length, color: '#dc3545' },
      { key: 'Running', value: this.pipelineListBoard.running.length, color: '#1E88E5' },
      { key: 'Others', value: this.pipelineListBoard.statusOthers, color: 'gray' }
    ]
    this.selectFilter(this.selected?.key)
  }
  onDateChange() {
    const filterData = { type: 'Pipeline', from: this.fromDate.value, to: this.toDate.value }
    this.dashboardService.setDateFilter(filterData);
  }

  setPipelineResourceData() {
    this.pipelineListBoard.low = this.pipelineResourceList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.resourceLimit === "low") || [];
    this.pipelineListBoard.medium = this.pipelineResourceList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.resourceLimit === "medium") || [];
    this.pipelineListBoard.high = this.pipelineResourceList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value && p.resourceLimit === "high") || [];
    const total = this.pipelineResourceList.filter(p => p.createdOn >= this.fromDate.value && p.createdOn <= this.toDate.value)?.length;
    this.pipelineListBoard.typeOthers = total - (this.pipelineListBoard.low.length + this.pipelineListBoard.medium.length + this.pipelineListBoard.high.length);

    this.donutChartData2 = [
      { key: 'Low', value: this.pipelineListBoard.low.length, color: '#28a745' },
      { key: 'Medium', value: this.pipelineListBoard.medium.length, color: '#ffc107' },
      { key: 'High', value: this.pipelineListBoard.high.length, color: '#dc3545' },
      // { key: 'Python', value: this.pipelineListBoard.python.length, color: '#4d78bc' },
      { key: 'Others', value: this.pipelineListBoard.typeOthers, color: 'gray' }
    ]
    this.selectFilter(this.selected?.key)
  }

  applyFilter(event){
    const data = JSON.parse(this.orginalData);
    this.tableData = data.filter(i=>i.pipelineDefinition.name.includes(event))
  }

  selectFilter(key) {
    this.selected = this.pipelineStatus.find(i => i.key === key);
    this.tableData = this.pipelineListBoard[key];
    this.orginalData = JSON.stringify(this.tableData);
    this.pipelineListBoard.total = this.pipelineListBoard.success.length + this.pipelineListBoard.failed.length + this.pipelineListBoard.running.length + this.pipelineListBoard.ignored.length + this.pipelineListBoard.typeOthers
    if (this.commonListTableComponent) {
      this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
    }
  }

  // actionControl(event) {
  //   if (event.action === 'view') {
  //     this.router.navigateByUrl(`/editor?id=${event.data.pipelineId}`)
  //   } if (event.action === 'monitor') {
  //     this.router.navigateByUrl(`/monitoring?id=${event.data.pipelineId}`)
  //   }
  // }
  actionControl(type,data) {
    if (type === 'view') {
      this.router.navigateByUrl(`/editor?id=${data.pipelineId}`)
    } if (type === 'monitor') {
      this.router.navigateByUrl(`/monitoring?id=${data.pipelineId}`)
    }
  }

}
