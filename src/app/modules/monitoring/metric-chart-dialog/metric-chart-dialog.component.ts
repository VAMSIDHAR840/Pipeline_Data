import { Component, Inject, Input, OnInit } from '@angular/core';
import { PipelineService } from '../../service/pipeline.service';

@Component({
  selector: 'app-metric-chart-dialog',
  templateUrl: './metric-chart-dialog.component.html',
  styleUrls: ['./metric-chart-dialog.component.css']
})
export class MetricChartDialogComponent implements OnInit {

  @Input('data') reqData: any;
  metricsData: any;
  data1: any;
  data2: any;
  data3: any;
  data4: any;
  eventLoader: boolean = false;

  chartDataReady: boolean = false;

  constructor(public pipelineService: PipelineService) {
  }

  ngOnInit(): void {
  }

  contentChange() {
  }

  ngOnChanges() {
    const chartContainer = document.querySelector('.metric-container').getBoundingClientRect();
    if (document.getElementById('metricdiv1') && document.getElementById('metricdiv1').innerHTML !== '') {
      document.getElementById('metricdiv1').innerHTML = '<div id="toolTipDiv"></div>';
      document.getElementById('metricdiv2').innerHTML = '';
      document.getElementById('metricdiv4').innerHTML = '';
    }
    if (document.getElementById('metricdiv3') && document.getElementById('metricdiv3').innerHTML !== '') {
      document.getElementById('metricdiv3').innerHTML = '';
    }
    this.eventLoader = true;
    this.pipelineService.getComponentMetrics(this.reqData).subscribe(result => {
      if(result.success){
      this.metricsData = result.data;
      this.data1 = { Data: [], Fields: [], Properties: [] };
      this.data2 = { Data: [], Fields: [], Properties: [] };
      this.data3 = { Data: [], Fields: [], Properties: [] };
      this.data4 = { Data: [], Fields: [], Properties: [] };
      let min = 0;
      let max = 0;
      this.metricsData['processedRecords'].forEach((record, ind) => {
        this.data3.Data.push({
          Produced: record.produced,
          Consumed: record.consumed,
          Timestamp: this.getFormattedDate(record.timestamp)
        });

        max = record.consumed > max ? record.consumed : max;
        max = record.produced > max ? record.produced : max;

        this.data2.Data.push({
          "minElapsedTime": record.minElapsedTime,
          "maxElapsedTime": record.maxElapsedTime,
          "avgElapsedTime": record.avgElapsedTime,
          "date": this.getFormattedDate(record.timestamp)
        });
      });
      if (!!this.metricsData['failedRecords'].length) {
        this.metricsData['failedRecords'].forEach((record, ind) => {
          this.data1.Data.push({
            "failed": record.records,
            "date": this.getFormattedDate(record.timestamp)
          });
        });
      }
      this.data3.Fields.push({
        "DisplayName": "Consumed",
        "Type": "Series",
        "visible": "true",
        "PlotRadius": "2",
        "Name": "Consumed",
        "Color": "#11A5FF",
        "axis": "left",
        "Precision": "0",
        "LineWidth": "1",
        "PlotTransparency": "1",
        "ChartType": "column"
      }, {
        "DisplayName": "Produced",
        "Type": "Series",
        "visible": "true",
        "PlotRadius": "2",
        "Name": "Produced",
        "Color": "#FFA500",
        "axis": "left",
        "Precision": "0",
        "LineWidth": "1",
        "PlotTransparency": "1",
        "ChartType": "column"
      }, {
        "DisplayName": "Time",
        "Type": "Category",
        "visible": "true",
        "PlotRadius": "0",
        "Name": "Timestamp",
        "Color": "#33FFFF",
        "axis": "none",
        "Precision": "0",
        "PlotTransparency": "0.8",
        "ChartType": "none"
      });
      if (!!this.metricsData['failedRecords'].length) {
        this.data1.Fields.push({
          "DisplayName": "Failed Records",
          "Type": "Series",
          "visible": "true",
          "PlotRadius": "2",
          "Name": "failed",
          "Color": "#FF0000",
          "axis": "left",
          "LineWidth": "1",
          "Precision": "0",
          "PlotTransparency": "1",
          "ChartType": "line"
        }, {
          "DisplayName": "Time",
          "Type": "Category",
          "visible": "true",
          "PlotRadius": "0",
          "Name": "date",
          "Color": "#33FFFF",
          "axis": "none",
          "Precision": "0",
          "PlotTransparency": "0.8",
          "ChartType": "none"
        });
      }
      this.data4.Data = [{
        "records": "Total Consumed",
        "value": this.metricsData.totalConsumed
      },
      {
        "records": "Total Failed",
        "value": this.metricsData.totalFailed
      }
      ];
      this.data4.Fields.push({
        "DisplayName": "Records",
        "Type": "Category",
        "visible": "true",
        "PlotRadius": "0",
        "Name": "records",
        "Color": "5011072",
        "axis": "none",
        "Precision": "0",
        "ChartType": "none"
      },
        {
          "DisplayName": "Record Value",
          "Type": "Series",
          "visible": "true",
          "PlotRadius": "3",
          "Name": "value",
          "Color": "#2382b5",
          "axis": "none",
          "Precision": "0",
          "ChartType": "none"
        });
      this.data2.Fields.push({
        "DisplayName": "Min Elapsed Time",
        "Type": "Series",
        "visible": "true",
        "PlotRadius": "2",
        "Name": "minElapsedTime",
        "Color": "#3C9BE5",
        "LineWidth": "1",
        "axis": "left",
        "Precision": "0",
        "PlotTransparency": "1",
        "ChartType": "line"
      }, {
        "DisplayName": "Max Elapsed Time",
        "Type": "Series",
        "visible": "true",
        "PlotRadius": "2",
        "Name": "maxElapsedTime",
        "Color": "#E63059",
        "axis": "left",
        "LineWidth": "1",
        "Precision": "0",
        "LineType": "straight",
        "PlotTransparency": "1",
        "ChartType": "line"
      }, {
        "DisplayName": "Avg Elapsed Time",
        "Type": "Series",
        "visible": "true",
        "PlotRadius": "2",
        "Name": "avgElapsedTime",
        "Color": "#E69E30",
        "axis": "left",
        "LineWidth": "1",
        "Precision": "0",
        "LineType": "straight",
        "PlotTransparency": "1",
        "ChartType": "line"
      }, {
        "DisplayName": "Date",
        "Type": "Category",
        "visible": "true",
        "PlotRadius": "3",
        "Name": "date",
        "Color": "#673AB7",
        "axis": "none",
        "Precision": "0",
        "LineWidth": "1.5",
        "LineType": "straight",
        "PlotTransparency": "0.5",
        "PlotType": "point",
        "ChartType": "none"
      });
      this.data3.Properties = {
        width: (chartContainer.width / 2 - 20).toString(),
        height: (chartContainer.height / 2 - 20).toString(),
        position: "relative",
        x: (5).toString(),
        y: (5).toString(),
        objectID: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F41',
        Chart: {
          Title: { showTitle: "false" },
          id: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F41',
          SubTitle: {
            showSubTitle: "true",
            Description: "Produced v/s Consumed",
            Align: "center",
            FontSize:"14",
            FontFamily :"Loto",
            FontStyle:"italic",
            FontWeight:"bold",
            FontColor:"#8d8b8b"
          },
          xAxis: {
            Description: "",
            LabelTilted: "true",
            Labelrotation: "-45",
            LabelFontSize: "10"
          },
          yAxis: {
            Description: "No. of Records",
            LabelFontSize: "10"
          },
          showTitle: "false",
          showTooltip: "true",
          showGradient: "false",
          showMaximizeButton: "false"
        }
      };
      this.data2.Properties = {
        width: (chartContainer.width / 2 - 20).toString(),
        height: (chartContainer.height / 2 - 20).toString(),
        position: "relative",
        x: (5 + (chartContainer.width / 2 - 20) + 10).toString(),
        y: (5).toString(),
        objectID: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F42',
        Chart: {
          Title: { showTitle: "false" },
          id: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F42',
          SubTitle: {
            showSubTitle: "true",
            Description: "Min v/s Max v/s Avg Elapsed Time",
            Align: "center",
            FontSize:"14",
            FontFamily :"Loto",
            FontStyle:"italic",
            FontWeight:"bold",
            FontColor:"#8d8b8b"
          },
          xAxis: {
            Description: "",
            LabelTilted: "true",
            Labelrotation: "-45",
            LabelFontSize: "10"
          },
          yAxis: {
            Description: "Time",
            LabelFontSize: "10"
          },
          showTitle: "false",
          showTooltip: "true",
          showGradient: "false",
          showMaximizeButton: "false"
        }
      };
      if (!!this.metricsData['failedRecords'].length) {
        this.data1.Properties = {
          width: (chartContainer.width / 2 - 15).toString(),
          height: (chartContainer.height / 2 - 15).toString(),
          position: "relative",
          x: (5).toString(),
          y: (5 + (chartContainer.height / 2 - 20) + 10).toString(),
          objectID: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F43',
          Chart: {
            Title: { showTitle: "false" },
            id: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F43',
            SubTitle: {
              showSubTitle: "true",
              Description: "Failed Records",
              Align: "center"
            },
            xAxis: {
              Description: "",
              LabelTilted: "true",
              Labelrotation: "-45",
              LabelFontSize: "10"
            },
            yAxis: {
              Description: "Time",
              LabelFontSize: "10"
            },
            showTitle: "false",
            showTooltip: "true",
            showGradient: "false",
            showMaximizeButton: "false"
          }
        };
      }
      this.data4.Properties = {
        width: (chartContainer.width / 2 - 20).toString(),
        height: (chartContainer.height / 2 - 20).toString(),
        position: "relative",
        x: !!this.metricsData['failedRecords'].length ? (5 + (chartContainer.width / 2 - 20) + 10).toString() : (5).toString(),
        y: (5 + (chartContainer.height / 2 - 20) + 10).toString(),
        objectID: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F44',
        Chart: {
          Title: { showTitle: "false" },
          id: 'Obj.784241DDN8439NB566NF0C7N7BBDD306B14F44',
          SubTitle: {
            showSubTitle: "true",
            Description: "Consumed v/s Failed Records",
            Align: "center",
            FontSize:"14",
            FontFamily :"Loto",
            FontStyle:"italic",
            FontWeight:"bold",
            FontColor:"#8d8b8b"
          },
          xAxis: {
            Description: "",
            LabelTilted: "true",
            Labelrotation: "-45",
            LabelFontSize: "10"
          },
          yAxis: {
            Description: "Time",
            LabelFontSize: "10"
          },
          showTitle: "false",
          showTooltip: "true",
          showGradient: "false",
          showMaximizeButton: "false"
        }
      };
      this.chartDataReady = true;
  }else{
    this.eventLoader = false
  }});
  }

  getFormattedDate(date) {
    var todayTime = new Date(date);
    var month = todayTime.getMonth() + 1;
    var day = todayTime.getDate();
    var year = todayTime.getFullYear();
    return month + "/" + day + "/" + year;
  }

  onDomChange($event: Event): void {
    if ($event['removedNodes'].length === 1) {
      this.eventLoader = false;
    }
  }
}
