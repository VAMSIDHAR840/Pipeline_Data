import { Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, QueryList, TemplateRef, ViewChild, ViewChildren, } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { PipelineService } from "../service/pipeline.service";
import { SnackBarService } from "../../core/helper/snack-bar.service";
import { EditorService } from "../editor/workflow-editor/editor.service";
import { LabelType, Options } from "@angular-slider/ngx-slider";
import { MatTableDataSource } from "@angular/material/table";
import { MatDialog } from "@angular/material/dialog";
import { ChartDialogComponent } from "./chartDialog/chart-dialog.component";
import { ConfirmDialogComponent } from "../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component";
import { CommonListTableComponent } from "../../shared/components/common-list-table/common-list-table.component";
import { PodLogListComponent } from "../../shared/components/pod-log-list/pod-log-list.component";
import { FormControl, Validators } from "@angular/forms";
import { MatMenuTrigger } from "@angular/material/menu";
import { MonitorServiceService } from "../../shared/components/common-list-table/monitor-service.service";
import { TranslatePipeService } from "../../core/services/translate-service/translate-pipe.service";
import { PipelineMonitorCompExpandComponent } from "./pipeline-monitor-comp-expand/pipeline-monitor-comp-expand.component";
@Component({
  selector: "app-monitoring",
  templateUrl: "./monitoring.component.html",
  styleUrls: ["./monitoring.component.css"],
})
export class MonitoringComponent implements OnInit, OnDestroy {
  @Input('componentData') componentData: any = null;
  loader: boolean = true;
  logList = [];
  queryParams: any;
  monitoringData: any;
  pipelineMonitoringData: any;
  pipelineId: any;
  componentId: any;
  monitorSelectedComponent: any;
  monitorSelectedInstance: any;
  originalmatricsData: any;
  isShowAllMetrics: boolean = false;
  runningStatus: boolean = false;
  matricData: any;
  shadowId: Number = -1;
  systemComponents: Array<Object>;
  componentList = [];
  componentListSystem = [];
  duplicateComponentList = [];
  metricData: any = {};
  componentDrawerTitle: string;
  isDrawerOpen = true;
  navigatorLan: string = ''
  tableColumns = [
    // { columnDef: 'componentName', header: 'pipelineAllData.sameNames.component_Name', class: 'font-size-12', img_value: { key: 'componentId', value: true, toolTip: true } },
    // { columnDef: 'componentStatus', header: 'pipelineAllData.sameNames.running', chip: true, class: 'text-center font-size-12' },
    // { columnDef: 'invocationType', header: 'pipelineAllData.sameNames.type', class: 'text-center font-size-12' },
    // { columnDef: 'instances', header: 'pipelineAllData.MonitoringComponent.instances', class: 'text-center font-size-12' },
    // { columnDef: 'lastProcessTime', header: 'pipelineAllData.sameNames.last_Processed_Time', class: 'text-center font-size-12', format: { pipe: 'medium' } },
    // { columnDef: 'lastProcessedSize', header: 'pipelineAllData.sameNames.last_Processed_Size', class: 'text-center font-size-12' },
    // { columnDef: 'lastProcessedCount', header: 'pipelineAllData.sameNames.last_Processed_Count', class: 'text-center font-size-12' },
    // { columnDef: 'totalNumberOfRecords', header: 'pipelineAllData.MonitoringComponent.total_Number_Of_Records', class: 'text-center font-size-12' },
    // { columnDef: 'consumedCpu', header: 'pipelineAllData.sameNames.cpu_Utilization', progressBar: 'cpuAlloted', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'consumedMemory', header: 'pipelineAllData.sameNames.memory_Utilization', progressBar: 'memoryAlloted', class: 'text-center font-size-12', style: { width: '10%' } },
    // { columnDef: 'expand', disableSort: true },
  ]
  tableData: any[] = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  @ViewChild(PodLogListComponent, { static: false }) podLogListComponent: PodLogListComponent;
  @ViewChild(PipelineMonitorCompExpandComponent, { static: false }) PipelineMonitorCompExpandComponent: PipelineMonitorCompExpandComponent;
  selectedTabIndex: Number = 0;
  screenScale : any = '1.25'
  data: { name: string; series: { name: string; value: number }[] }[];
  showDataLoader: boolean = false;
  showOneComp: boolean = false;
  interval: number = 30;
  pipelineInfo: any;
  selectedComponent: any;
  copied = ''

  @Output('closeDrawer') action: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  @ViewChildren('mertircsChart') chartContainers: QueryList<ElementRef>;

  @ViewChild('monitorStatus') monitorStatus: TemplateRef<any>;
  @ViewChild('lastProccessedTime') lastProccessedTime: TemplateRef<any>;
  @ViewChild('cpuAllocation') cpuAllocation: TemplateRef<any>;
  @ViewChild('memoryAllocation') memoryAllocation: TemplateRef<any>;

  dateRange: any[] = this.customDateRange();

  minValue = new Date().setHours(new Date().getHours() - 24);
  highValue = this.dateRange[0];

  startDate = new FormControl(this.getPreviousDay(), Validators.required);
  endDate = new FormControl(new Date(), Validators.required);
  customInterval = new FormControl(30, Validators.required);
  currentTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  monitorOptions: string[] = ['Monitor', 'Data Metrics', 'System Logs']
  hideComponents : any[] = [
    'comp_16188590124008978',
    'comp_15837406714346200',
    'comp_15317536254503819',
    'comp_16266709797858383',
    'comp_15429708103189102',
    'comp_15623306287126431',
    'comp_15607616233097688',
    'comp_15458157747552150',
    'comp_15357252306661056',
    'comp_15472114211486644',
    'comp_16110864826607933',
    'comp_16577009148928117',
    'comp_15319949855262299',
    'comp_16221054938327658',
    'comp_16497625128304504',
    'comp_15106536254503819'
  ]
  options: Options = {
    floor: parseInt(this.dateRange[6]),
    ceil: parseInt(this.dateRange[0]),
    translate: (value: number, label: any): string => {
      switch (label) {
        case LabelType.Low:
          return new Date(value).toLocaleString();
        case LabelType.High:
          return new Date(value).toLocaleString();
        default:
          return ''
      }
    },
  };

  constructor(
    public pipelineService: PipelineService,
    private router: Router,
    private route: ActivatedRoute,
    private editorService: EditorService,
    private snackBarService: SnackBarService,
    private monitorDataService: MonitorServiceService,
    public dialog: MatDialog,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngAfterViewInit() {
    // this.showAllMetrics();
    this.tableColumns = [
      { columnDef: 'componentName', header: 'Name' },
      { columnDef: 'componentStatus', header: 'Status', template: this.monitorStatus },
      { columnDef: 'invocationType', header: 'Type' },
      { columnDef: 'instances', header: 'Instances' },
      { columnDef: 'lastProcessTime', header: 'Last Processed Time', template: this.lastProccessedTime },
      { columnDef: 'lastProcessedSize', header: 'Last Processed Size' },
      { columnDef: 'lastProcessedCount', header: 'Last Processed Count' },
      { columnDef: 'totalNumberOfRecords', header: 'Total Number Of Records' },
      { columnDef: 'consumedCpu', header: 'CPU Utilization', template: this.cpuAllocation, style: { width: '12%' } },
      { columnDef: 'consumedMemory', header: 'Memory Utilization', template: this.memoryAllocation, style: { width: '12%' } },
    ]
  }

  getPreviousDay(): Date {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay;
  }
  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
    this.monitorDataService.setDrawerState(true);
  }
  lastTime(minutes: number) {
    this.endDate.setValue(new Date());
    const milliseconds = minutes * 60 * 1000;
    const oneMinuteAgo = new Date(new Date().getTime() - milliseconds);
    this.startDate.setValue(oneMinuteAgo);
  }

  applyDateRange() {
    this.interval = this.customInterval.value;
    this.minValue = new Date(this.startDate.value).getTime();
    this.highValue = new Date(this.endDate.value).getTime();
    this.showAllMetrics();
    this.menuTrigger.closeMenu();
  }

  ngOnInit() {
    this.navigatorLan = navigator.language
    this.getComponentNameIcon()
    let selectedComp
    if (this.componentData) {
      this.pipelineId = this.componentData.pipelineId;
      this.selectedTabIndex = this.componentData.tab ? Number(this.componentData.tab) : this.selectedTabIndex;
      selectedComp = this.componentData.instanceId;
    } else {
      this.queryParams = this.route.queryParams.subscribe((params) => {
        if (params.id) {
          this.pipelineId = params.id;
          this.selectedTabIndex = params.tab ? Number(params.tab) : this.selectedTabIndex;
          selectedComp = params.instanceId;
        }
      });
    }
    this.getPipeline(selectedComp);
    // this.monitorDataService.getSelectedComponent.subscribe(result => {
    //   this.monitorSelectedComponent = result;
    // })
    // this.monitorDataService.getSelectedInstance.subscribe(result => {
    //   this.monitorSelectedInstance = result;
    // })
    this.monitorDataService.getSelectedInstance.subscribe(result => {
      this.monitorSelectedInstance = result;
    })
  }

  getPipeline(compInstId?) {
    this.pipelineService.getPipelineById(this.pipelineId).subscribe(
      (res) => {
        if (res && res.hasOwnProperty("success") && res["success"]) {
          this.pipelineInfo = res.data;
          this.runningStatus = this.pipelineInfo.isRunning;
          this.componentList = this.componentListSystem = this.pipelineInfo.components || [];
          this.duplicateComponentList = this.componentList;
          this.selectedComponent = compInstId ? this.componentList.find(comp => comp?.componentInstanceId === compInstId) : this.componentList[0];
          this.refreshData();
        }
      },
      (error) => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.get_pipeline_details_service_is_failed`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  getComponentNameIcon() {
    this.editorService.getAllComponentIcons().subscribe(
      (result) => {
        if (result && result.hasOwnProperty("success") && result.success) {
          this.systemComponents = result.data;
        }
      },
      (error) => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  customDateRange(): Date[] {
    const dates: any = [];
    for (let i: number = 0; i < 7; i++) {
      let d = new Date();
      dates.push(d.setDate(d.getDate() - i));
    }
    return dates;
  }

  searchComponent(filterValue: string) {
    this.componentList = this.duplicateComponentList;
    filterValue = filterValue.trim().toLowerCase()
    this.componentList = this.componentList.filter(list => {
      return list.displayName.toLowerCase().includes(filterValue)
    })
  }

  navigate(type: string = '') {
    let path: string = "";
    let requireID: boolean = true;
    switch (type) {
      case "edit": {
        path = "/editor";
        break;
      }
      case 'test': {
        path = '/testing';
        break;
      }
      case 'failure': {
        path = '/failure';
        break;
      }
    }
    if (requireID) {
      path += `?id=${this.pipelineId}`;
    }
    this.router.navigateByUrl(path);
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

  refreshData() {
    this.monitorDataService.setSelectedInstance(null)
    this.monitorSelectedComponent = null
    if (this.selectedTabIndex === 0) {
      this.loader = true;
      this.pipelineService.getPipelineMonitoringLogs(this.pipelineId).subscribe(
        (result) => {
          if (result.success && result.data) {
            this.runningStatus = result.data.pipelineStatus
            this.pipelineMonitoringData = result.data;
            this.pipelineMonitoringData.lastActivated = this.pipelineMonitoringData?.lastActivated ?
              this.pipelineMonitoringData.lastActivated.replace(/ *\[[^)]*\] */g, '') : '';
            this.pipelineMonitoringData.lastDeactivated =
              this.pipelineMonitoringData.lastDeactivated ? this.pipelineMonitoringData.lastDeactivated.replace(/ *\[[^)]*\] */g, '') : '';
            this.tableData = result.data.componentMonitorLogs || [];
            this.monitoringData = result.data.componentMonitorLogs || [];

            // this.commonListTableComponent?.dataSource = new MatTableDataSource<any>(this.tableData);
          } else {
            this.snackBarService.open(result.message, "Try Again!", {
              type: "error",
            });
          }
          this.loader = false;
        },
        (error) => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.monitor_list_service_is_failed`), "Try Again!", {
            type: "error",
          });
          this.loader = false;
        }
      );
    } else if (this.selectedTabIndex === 1) {
      this.screenScale = window.devicePixelRatio
      // this.showDataLoader = true;
      this.selectedComponent = this.componentData?.instanceId ? this.componentList.find(comp => comp?.componentInstanceId === this.componentData.instanceId) : this.componentList[0];
      this.showAllMetrics();
    } else if (this.selectedTabIndex === 2) {
      this.loader = false;
      this.componentList = this.componentList.filter(component => !this.hideComponents.includes(component.componentId));
      this.selectedComponent = this.componentData?.instanceId ? this.componentList.find(comp => comp?.componentInstanceId === this.componentData.instanceId) : this.componentList[0];
      this.onSelectPodComp(this.selectedComponent);
    }
  }

  actionControl(event) {
    if (event.action === "expandedRow") {
      this.PipelineMonitorCompExpandComponent?.setCompInstanceLogs(event.selectedRow);
      this.monitorSelectedComponent = event.selectedRow;
      this.monitorDataService.setSelectedInstance(null);
    } if (event.action === "collapseRow") {
      this.monitorSelectedComponent = null
      this.monitorDataService.setSelectedInstance(null);
    }
  }

  onSelectPodComp(component) {
    this.selectedComponent = component;
    const podData = { name: component?.componentInstanceId, id: this.pipelineInfo.pipelineId }
    setTimeout(() => {
      this.podLogListComponent?.getPodNames(podData, true);
    }, 500);
  }

  onTabChanged(ev) {
    this.componentList = this.componentListSystem
    this.selectedTabIndex = this.monitorOptions.findIndex(option => option === ev);
    this.selectedComponent = this.componentList[0];
    this.refreshData();
    if (document.getElementById("toolTipDiv") && document.getElementById("toolTipDiv").innerHTML !== "") {
      document.getElementById("toolTipDiv").parentNode.removeChild(document.getElementById("toolTipDiv"));
    }
  }

  goBack() {
    this.router.navigateByUrl('/pipelines')
  }

  scrollToEnd() {
    setTimeout(() => {
      if (this.chartContainers) {
        this.chartContainers.forEach(chartContainer => {
          const container = chartContainer.nativeElement;
          container.scrollLeft = container.scrollWidth;
        });
      }
    }, 30);
  }

  gotoFailurePage(node) {
    this.router.navigateByUrl(`${"/failure"}?id=${this.pipelineId}&instanceId=${node.componentInstanceId}`);
  }

  getBackground(comp, i) {
    const data = { outPut: '0%', inPut: '0%', failed: '0%' }
    const inPer = ((i.inputRecords && comp.highestValue) ? (i.inputRecords / comp.highestValue) : 0) * 100
    const outPer = ((i.outputRecords && comp.highestValue) ? (i.outputRecords / comp.highestValue) : 0) * 100
    const failedPer = ((i.failedRecords && comp.highestValue) ? (i.failedRecords / comp.highestValue) : 0) * 100
    data.inPut = `${inPer}%`
    data.outPut = `${outPer}%`
    data.failed = `${failedPer}%`
    return data;
  }



  selectSingleComponent(node) {
    if (node) {
      this.showDataLoader = true;
      this.isShowAllMetrics = false;
      this.selectedComponent = node;
      let data = {
        compId: node.componentInstanceId,
        startTime: new Date(this.minValue).toISOString(),
        endTime: new Date(this.highValue).toISOString(),
        interval: this.interval,
      };
      this.originalmatricsData = [];
      this.pipelineService.getPipelineTimelineForComp(data).subscribe(
        (result) => {
          if (result.success && result.data) {
            let highestValue = 0;
            result.data.windows.forEach(entry => {
              const inputRecords = entry.inputRecords || 0;
              const outputRecords = entry.outputRecords || 0;
              highestValue = Math.max(highestValue, inputRecords, outputRecords);
            });
            result.data.highestValue = highestValue;
            result.data.componentName = node.displayName
            const lagValue = Number(result.data.lag);
            result.data.lag = isNaN(lagValue) ? '' : lagValue;
            this.originalmatricsData = [result.data];
            this.scrollToEnd();
          } else {
            this.snackBarService.open(result.error, "Try Again!", { type: "error" });
          }
          this.showDataLoader = false;
          this.loader = false;
        },
        (error) => {
          this.showDataLoader = false;
        }
      );
    }
  }

  showAllMetrics() {
    if (this.isShowAllMetrics) {
      let data = {
        pipelineId: this.pipelineId,
        metaData: {
          startTime: new Date(this.minValue).toISOString(),
          endTime: new Date(this.highValue).toISOString(),
          window: this.interval,
        }
      };
      this.processData(data)
    } else {
      this.selectedComponent = !this.selectedComponent ? this.componentList[0] : this.selectedComponent;
      this.selectSingleComponent(this.selectedComponent)
    }
  }

  processData(data) {
    this.showDataLoader = true;
    this.selectedComponent = null;
    this.originalmatricsData = []
    this.pipelineService.getPipelineTimeline(data).subscribe(
      (result) => {
        if (result.success && result.data) {
          for (let item of result.data) {
            let highestValue = 0;
            item.windows.forEach(entry => {
              const inputRecords = entry.inputRecords || 0;
              const outputRecords = entry.outputRecords || 0;
              highestValue = Math.max(highestValue, inputRecords, outputRecords);
            });
            item.highestValue = highestValue;
            const lagValue = Number(item.lag);
            item.lag = isNaN(lagValue) ? '' : lagValue;
          }
          this.originalmatricsData = result.data
          this.pipelineService.getPipelineLag(data.pipelineId).subscribe(lagResult => {
            this.originalmatricsData.filter((res) => {
              lagResult.data.forEach((element, index) => {
                if (res.componentInstanceId === element.componentInstanceId) {
                  const lagValue = Number(element.lag)
                  this.originalmatricsData[index].lag = isNaN(lagValue) ? '' : lagValue
                }
              })
            })
          })
          this.scrollToEnd();
        } else {
          this.snackBarService.open(result.error, "Try Again!", { type: "error" });
        }
        this.showDataLoader = false;
      },
      (error) => {
        this.showDataLoader = false;
      }
    );
  }

  showWindow(node) {
    if (node && this.originalmatricsData && this.originalmatricsData.length > 0) {
      let id = this.originalmatricsData.findIndex((data) => data.componentInstanceId === node.componentInstanceId);
      this.shadowId = id;
    }
  }

  applyFilter(filterValue: string) {
    if (filterValue !== '') {
      this.tableData = this.monitoringData.filter((user) =>
        user?.componentName.toLocaleLowerCase().includes(filterValue.toLocaleLowerCase())
      );
    } else {
      this.tableData = [...this.monitoringData];
    }
    // this.commonListTableComponent.dataSource.filter = filterValue.trim().toLowerCase();
  }

  closeDrawer() {
    this.monitorDataService.setSelectedInstance(null);
    this.action.emit({ action: true })
  }

  checkNoData(data) {
    if (data) {
      return data.every(i =>
        i.metricType !== 'success' && i.metricType !== 'failure'
      );
    } else {
      return true
    }

  }

  dataMatricPrep(comp, matric) {
    this.componentDrawerTitle = this.componentList.filter(component => component.componentInstanceId === comp.componentInstanceId)[0].displayName;
    this.metricData = {
      compInstId: comp.componentInstanceId,
      start: (matric.windowStartTime),
      end: (matric.windowEndTime),
    };
    const chartDialog = this.dialog.open(ChartDialogComponent, {
      data: {
        metricData: this.metricData,
        title: this.componentDrawerTitle,
        status: matric.metricType,
        pipelineId: this.pipelineId,
      },
      height: 'calc(100vh - 40px)',
      width: '80vw',
      position: { right: '0%' },
      panelClass: ["animate__animated", "animate__slideInRight", "chart-dialog"],
    })

    chartDialog.afterClosed().subscribe(result => {
      const toolTipDiv = document.getElementById('toolTipDiv');
      if (toolTipDiv) {
        toolTipDiv.parentElement.removeChild(toolTipDiv);
      }
    })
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
        this.pipelineService.clearMetricsData(this.pipelineId).subscribe(result => {
          if (result.success) {
            this.refreshData();
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              result.message), '', {
              type: 'success'
            });
          } else if (!(result.success)) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              result.message), '', {
              type: 'warning'
            });
          }
        }, err => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
            type: "error",
          });
        })
      }
    })
  }

  ngOnDestroy() {
    if (
      document.getElementById("toolTipDiv") &&
      document.getElementById("toolTipDiv").innerHTML !== ""
    ) {
      document
        .getElementById("toolTipDiv")
        .parentNode.removeChild(document.getElementById("toolTipDiv"));
    }
  }
}
