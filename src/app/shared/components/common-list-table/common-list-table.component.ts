import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { tableActions } from './table-actions';
import { MatSort, Sort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { InstanceLogsComponent } from '../instance-logs/instance-logs.component';
import { PipelineMonitorCompExpandComponent } from '../../../modules/monitoring/pipeline-monitor-comp-expand/pipeline-monitor-comp-expand.component';
import { KafkaTopicMessagesComponent } from './kafka-topic-messages/kafka-topic-messages.component';
import { MonitorServiceService } from './monitor-service.service';

@Component({
  selector: 'app-common-list-table',
  templateUrl: './common-list-table.component.html',
  styleUrls: ['./common-list-table.component.css'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ]
})
export class CommonListTableComponent implements OnInit {
  @Input('columns') columns;
  @Input('data') data;
  @Input('imgData') imgData;
  @Input('cursor') cursor;
  @Input('expandTable') expandTable;
  @Input('hidePaginator') hidePaginator;
  @Input('hideHeader') hideHeader;
  tableActions = tableActions
  displayedColumns = [];
  tableColumns = [];
  tableData = [];
  orginalData = [];
  dataSource = new MatTableDataSource<any>([]);
  expandedElement: any;
  selectRow: any
  navigateLan : string = ''
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Output('action') action: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild(InstanceLogsComponent, { static: false }) InstanceLogsComponent: InstanceLogsComponent;
  @ViewChild(PipelineMonitorCompExpandComponent, { static: false }) PipelineMonitorCompExpandComponent: PipelineMonitorCompExpandComponent;
  @ViewChild(KafkaTopicMessagesComponent, { static: false }) kafkaTopicMessagesComponent: KafkaTopicMessagesComponent;

  constructor(private monitorDataService: MonitorServiceService) { }

  ngOnInit(): void {
    this.navigateLan = navigator.language
    this.monitorDataService.setSelectedComponent(null);
    this.monitorDataService.setSelectedInstance(null);
    this.monitorDataService.setSelectedJobInstance(null);
  }

  ngOnDestroy() {
    if (document.getElementById("toolTipDiv") && document.getElementById("toolTipDiv").innerHTML !== "") {
      document.getElementById("toolTipDiv").parentNode.removeChild(document.getElementById("toolTipDiv"));
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.columns?.currentValue && changes?.data?.currentValue) {
      this.tableColumns = changes.columns.currentValue;
      this.displayedColumns = this.columns.map(c => c.columnDef);
      setTimeout(() => {
        this.tableData = changes.data.currentValue;
        this.dataSource = new MatTableDataSource<any>(this.tableData);
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        }
      }, 600);
    }
    if (document.getElementById("toolTipDiv") && document.getElementById("toolTipDiv").innerHTML !== "") {
      document.getElementById("toolTipDiv").parentNode.removeChild(document.getElementById("toolTipDiv"));
    }
  }

  actionControl(action, data) {
    if (this.expandTable) {
      this.expandedElement = this.expandedElement === data ? null : data;
       const expandTables = ['jobInstanceMonitor', 'compInstanceMonitor', 'pipelineMonitor', 'topicMessage', 'resourceMetrics', 'resourceMetricsLive', 'podMetrics']
      if (this.expandedElement && action === 'selectRow' && expandTables.includes(this.expandTable)) {
        setTimeout(() => {
          switch (this.expandTable) {
            case 'jobInstanceMonitor':
              this.monitorDataService.getDrawerState.subscribe(isBool => {
                if (isBool) {
                  this.monitorDataService.setSelectedJobInstance(data);
                  this.InstanceLogsComponent?.getJobInstanceMonitoring(data.hostName, this.expandTable);
                }
              })
              this.monitorDataService.setSelectedJobInstance(data);
              this.InstanceLogsComponent?.getJobInstanceMonitoring(data.hostName, this.expandTable);
              break;
            case 'compInstanceMonitor':
              this.monitorDataService.getDrawerState.subscribe(isOpen => {
                if (isOpen) {
                  this.monitorDataService.setSelectedInstance(data);
                  this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(data, this.expandTable);
                }
              });
              this.monitorDataService.setSelectedInstance(data);
              this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(data, this.expandTable);
              break;
            case 'pipelineMonitor':
              this.monitorDataService.setSelectedComponent(data);
              this.PipelineMonitorCompExpandComponent?.setCompInstanceLogs(data);
              break;
            case 'topicMessage': this.kafkaTopicMessagesComponent?.setQueryData(data); break;
            default: break;
          }
        }, 500);
      } else {
        switch (this.expandTable) {
          case 'jobInstanceMonitor':
            this.monitorDataService.setSelectedJobInstance(null);
            this.monitorDataService.setDrawerState(false)
            break;
          case 'compInstanceMonitor':
            this.monitorDataService.setSelectedInstance(null);
            this.monitorDataService.setDrawerState(false)
            break;
          case 'pipelineMonitor':
            this.monitorDataService.setSelectedInstance(null);
            this.monitorDataService.setSelectedComponent(null);
            break;
          default: break;
        }
        this.action.emit({ action, data });
      }
    }
    else {
      this.selectRow = data;
      this.action.emit({ action, data });
    }
    if (document.getElementById("toolTipDiv") && document.getElementById("toolTipDiv").innerHTML !== "") {
      document.getElementById("toolTipDiv").parentNode.removeChild(document.getElementById("toolTipDiv"));
    }
  }

  sortData(sort: Sort) {
    const data = this.dataSource.data.slice();
    if (!this.orginalData.length || data.length !== this.orginalData.length) {
      this.orginalData = [...data]
    }
    if (!sort.active || sort.direction === '') {
      this.dataSource.data = this.orginalData;
      return;
    }
    this.dataSource.data = data.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      const valueA = eval('a.' + sort.active);
      const valueB = eval('b.' + sort.active);
      return this.compare(valueA, valueB, isAsc);
    });
  }

  compare(a: any, b: any, isAsc: boolean) {
    if (a < b) {
      return isAsc ? -1 : 1;
    } else if (a > b) {
      return isAsc ? 1 : -1;
    } else {
      return 0;
    }
  }

  clusterEventAction(event) {
    this.action.emit(event);
  }

}