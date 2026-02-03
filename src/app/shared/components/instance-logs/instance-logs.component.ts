import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { JobsService } from '../../../modules/service/jobs.service';
import { PipelineService } from '../../../modules/service/pipeline.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-instance-logs',
  templateUrl: './instance-logs.component.html',
  styleUrls: ['./instance-logs.component.css']
})
export class InstanceLogsComponent implements OnInit {
  instanceType: string
  selectedHost: string
  chartWidth: number
  chart: any = { Data: [], Fields: [], Properties: [] };
  chart1: any = { Data: [], Fields: [], Properties: [] };
  chart2: any = { Data: [], Fields: [], Properties: [] };
  divChart: number = 1;
  rowIdx: number = 0;
  loader: boolean = false;
  logLoader: boolean = false;
  componentName: string = '';
  logList = [];
  @Input() index
  @ViewChild("chartContainer") chartContainer: ElementRef;
  constructor(
    private jobService: JobsService,
    private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit(): void {
    this.loader = true;
  }

  getMonitoringInstanceLogs(hostName: string, expandType: string) {
    this.instanceType = expandType
    this.selectedHost = hostName
    const containerWidth = this.chartContainer
      ? this.chartContainer?.nativeElement?.offsetWidth
      : 0;
    this.chartWidth = this.instanceType === 'compInstanceMonitor' ? (containerWidth ? (containerWidth - 20) / 4 : screen.width / 4) :
      (containerWidth ? (containerWidth + 7) / 2 : screen.width / 2);
    // chart for memory
    this.chart = { Data: [], Fields: [], Properties: [] };
    this.chart.Fields.push(
      {
        DisplayName: "memory",
        Type: "Series",
        visible: "true",
        PlotRadius: "2",
        Name: "memory",
        Color: "#26CEFF",
        axis: "left",
        Precision: "0",
        LineWidth: "1",
        PlotTransparency: "1",
        ChartType: "line",
      },
      {
        DisplayName: "time",
        Type: "Category",
        visible: "true",
        PlotRadius: "0",
        Name: "time",
        Color: "#33FFFF",
        axis: "none",
        Precision: "0",
        PlotTransparency: "0.8",
        ChartType: "none",
      }
    );
    this.chart.Properties = {
      x: "0",
      y: "0",
      width: (this.chartWidth - 5).toString(),
      height: "280",
      objectID: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F",
      Chart: {
        Title: { showTitle: "false" },
        id: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F",
        SubTitle: {
          showSubTitle: "true",
          Description: "Memory Usage",
          Align: "center",
          FontSize:'10',
          FontFamily:"Roboto",
          FontStyle:"italic",
          FontWeight:"normal"
        },
        xAxis: {
          Description: "",
          LabelTilted: "true",
          Labelrotation: "-45",
          LabelFontSize: "10",
        },
        yAxis: {
          Description: "Memory",
          LabelFontSize: "10",
        },
        showTitle: "false",
        showTooltip: "true",
        showGradient: "false",
        showMaximizeButton: "true",
      },
    };
    // chart for cpu
    this.chart1 = { Data: [], Fields: [], Properties: [] };
    this.chart1.Fields.push(
      {
        DisplayName: "core",
        Type: "Series",
        visible: "true",
        PlotRadius: "2",
        Name: "core",
        Color: "#ff2626",
        axis: "left",
        Precision: "0",
        LineWidth: "1",
        PlotTransparency: "1",
        ChartType: "line",
      },
      {
        DisplayName: "time",
        Type: "Category",
        visible: "true",
        PlotRadius: "0",
        Name: "time",
        Color: "#673AB7",
        axis: "none",
        Precision: "0",
        PlotTransparency: "0.8",
        ChartType: "none",
      }
    );
    this.chart1.Properties = {
      width: this.instanceType === 'jobInstanceMonitor' ? (this.chartWidth - 13).toString() : (this.chartWidth - 5).toString(),
      height: "280",
      x: (this.chartWidth + 5).toString(),
      y: "0",
      objectID: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F1",
      Chart: {
        Title: { showTitle: "false" },
        id: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F1",
        SubTitle: {
          showSubTitle: "true",
          Description: "CPU Usage",
          Align: "center",
          FontSize:'10',
          FontFamily:"Roboto",
          FontStyle:"italic",
          FontWeight:"normal"
        },
        xAxis: {
          Description: "",
          LabelTilted: "true",
          Labelrotation: "-45",
          LabelFontSize: "10",
        },
        yAxis: {
          Description: "Core",
          LabelFontSize: "10",
        },
        showTitle: "false",
        showTooltip: "true",
        showGradient: "false",
        showMaximizeButton: "true",
      },
    };
    if (this.instanceType === 'compInstanceMonitor') {
      // chart for records
      this.chart2 = { Data: [], Fields: [], Properties: [] };
      this.chart2.Fields.push(
        {
          DisplayName: "records",
          Type: "Series",
          visible: "true",
          PlotRadius: "2",
          Name: "records",
          Color: "#FFA500",
          axis: "left",
          Precision: "0",
          LineWidth: "1",
          PlotTransparency: "1",
          ChartType: "line",
        },
        {
          DisplayName: "time",
          Type: "Category",
          visible: "true",
          PlotRadius: "0",
          Name: "time",
          Color: "#FFA500",
          axis: "none",
          Precision: "0",
          PlotTransparency: "0.8",
          ChartType: "none",
        }
      );
      this.chart2.Properties = {
        width: (this.chartWidth - 5).toString(),
        height: "280",
        x: ((2 * this.chartWidth) + 10).toString(),
        y: "0",
        objectID: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F2",
        Chart: {
          Title: { showTitle: "false" },
          id: "Obj.784241DDN8439NB566NF0C7N7BBDD306B14F2",
          SubTitle: {
            showSubTitle: "true",
            Description: "Records per Process Execution",
            Align: "center",
            FontSize:'10',
            FontFamily:"Roboto",
            FontStyle:"italic",
            FontWeight:"normal"
          },
          xAxis: {
            Description: "",
            LabelTilted: "true",
            Labelrotation: "-45",
            LabelFontSize: "10",
          },
          yAxis: {
            Description: "Records",
            LabelFontSize: "10",
          },
          showTitle: "false",
          showTooltip: "true",
          showGradient: "false",
          showMaximizeButton: "true",
        },
      };
    }
  }

  getJobInstanceMonitoring(hostName: string, expandType: string) {
    this.jobService.getJobMonitoringInstanceLogs(hostName).subscribe(result => {
      this.getMonitoringInstanceLogs(hostName, expandType);
      if (result.success) {
        for (let record of result.data) {
          this.chart.Data.push({
            memory: parseFloat(record.usedMemory),
            time: new Date(record.timestamp.$date).toLocaleTimeString(),
          });
          this.chart1.Data.push({
            core: JSON.parse(record.ext).consumedCPU,
            time: new Date(record.timestamp.$date).toLocaleTimeString(),
          });
        };
        setTimeout(() => {
          this.loader = false;
        }, 1000);
      }
    })
  }

  getCompInstanceMonitoringAndLogs(data, expandType: string) {
    this.componentName = data.componentName;
    this.getComponentLogs(data.hostName)
    this.pipelineService.getMonitoringLogs(data.hostName).subscribe((result) => {
      this.getMonitoringInstanceLogs(data.hostName, expandType);
      for (let record of result.data) {
        this.chart.Data.push({
          memory: parseFloat(record.usedMemory),
          time: new Date(record.timestamp.$date).toLocaleTimeString(),
        });
        this.chart1.Data.push({
          core: JSON.parse(record.ext).consumedCPU,
          time: new Date(record.timestamp.$date).toLocaleTimeString(),
        });
        this.chart2.Data.push({
          records: JSON.parse(record.ext).numberOfRecords,
          time: new Date(record.timestamp.$date).toLocaleTimeString(),
        });
      };
      setTimeout(() => {
        this.loader = false;
      }, 1500);
    });
  }

  getComponentLogs(hostName: string) {
    this.logList = [];
    this.logLoader = true;
    if (hostName) {
      this.pipelineService.getLogsByHostName(hostName).subscribe(
        (res) => {
          if (res.success && res.data) {
            let logs = res.data;
            logs.forEach((log) => {
              this.logList.push({
                logType: log["logType"].toLowerCase(),
                message: log["message"],
                timestamp: log["timestamp"],
              });
            });
          }
          this.logLoader = false;
        },
        (error) => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`) , "Try Again!", { type: "error" });
          this.logLoader = false;
        }
      );
    }
  }

}
