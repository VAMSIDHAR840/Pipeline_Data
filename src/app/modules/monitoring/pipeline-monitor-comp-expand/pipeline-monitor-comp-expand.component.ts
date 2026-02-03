import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { InstanceLogsComponent } from '../../../shared/components/instance-logs/instance-logs.component';
import { MonitorServiceService } from '../../../shared/components/common-list-table/monitor-service.service';

@Component({
  selector: 'app-pipeline-monitor-comp-expand',
  templateUrl: './pipeline-monitor-comp-expand.component.html',
  styleUrls: ['./pipeline-monitor-comp-expand.component.css']
})
export class PipelineMonitorCompExpandComponent implements OnInit {

  tableColumns = []

  tableData: any[] = [];

  @ViewChild('lastProccessedTime') lastProccessedTime: TemplateRef<any>;
  @ViewChild('cpuAllocation') cpuAllocation: TemplateRef<any>;
  @ViewChild('memoryAllocation') memoryAllocation: TemplateRef<any>;

  @ViewChild(InstanceLogsComponent, { static: false }) InstanceLogsComponent: InstanceLogsComponent;

  constructor( private monitorDataService: MonitorServiceService) {
   }

  ngOnInit(): void { }

  ngAfterViewInit() {
    this.tableColumns = [
      { columnDef: 'instanceName', header: 'Host Name', },
      { columnDef: 'lastProcessTime', header: 'Last Processed Time', template: this.lastProccessedTime },
      { columnDef: 'lastProcessedSize', header: 'Last Processed Size' },
      { columnDef: 'lastProcessedCount', header: 'Last Processed Count' },
      { columnDef: 'minCPUUsage', header: 'Min CPU Usage', },
      { columnDef: 'maxCpuUsage', header: 'Max CPU Usage', },
      { columnDef: 'minMemoryUsage', header: 'Min Memory Usage', },
      { columnDef: 'maxMemoryUsage', header: 'Max Memory Usage' },
      { columnDef: 'consumedCpu', header: 'CPU Utilization', template: this.cpuAllocation, style: { width: '12%' } },
      { columnDef: 'consumedMemory', header: 'Memory Utilization', template: this.memoryAllocation, style: { width: '12%' } },
    ]
  }

  setCompInstanceLogs(data) {
    if (data && data.instanceLogs) {
      this.tableData = data.instanceLogs
        .map((value) => {
          value.componentName = data.componentName
          return value;
        });
    }
  }

  actionControl(event) {
    // 'compInstanceMonitor'
    // this.monitorDataService.getDrawerState.subscribe(isOpen => {
    //   if (isOpen) {
    //     this.monitorDataService.setSelectedInstance(data);
    //     this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(data, this.expandTable);
    //   }
    // });
    // this.monitorDataService.setSelectedInstance(data);
    if(event.action === "expandedRow"){
      this.monitorDataService.getDrawerState.subscribe(isOpen => {
        if (isOpen) {
          this.monitorDataService.setSelectedInstance(event.selectedRow);
          this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(event.selectedRow, 'compInstanceMonitor');
        }
      });
      this.monitorDataService.setSelectedInstance(event.selectedRow);
      this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(event.selectedRow, 'compInstanceMonitor');
    }if(event.action === "collapseRow"){
      this.monitorDataService.setSelectedInstance(null);
    }
      // this.InstanceLogsComponent?.getCompInstanceMonitoringAndLogs(event.selectedRow, 'compInstanceMonitor');
  }
}
