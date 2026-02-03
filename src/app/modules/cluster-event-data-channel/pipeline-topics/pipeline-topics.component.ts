import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonListTableComponent } from '../../../shared/components/common-list-table/common-list-table.component';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { ClusterEventDetailsComponent } from '../../../shared/components/common-list-table/cluster-event-details/cluster-event-details.component';

@Component({
  selector: 'app-pipeline-topics',
  templateUrl: './pipeline-topics.component.html',
  styleUrls: ['./pipeline-topics.component.css']
})
export class PipelineTopicsComponent implements OnInit, AfterViewInit {
  tableColumns = [
    // { columnDef: 'pipelineName' }, class : 'text-left' , header: 'pipelineAllData.PipelineTopicsComponent.pipeline_Name', click: true, tooltip: 'pipelineAllData.sameNames.go_to_Pipeline' },
    // { columnDef: 'noOfEvents', "font-weight": 'bold' }, header: 'pipelineAllData.PipelineTopicsComponent.number_of_events', class: 'text-center' },
    // { columnDef: 'status' }, header: 'pipelineAllData.sameNames.status', class: 'text-center', activeStatus: true },
    // { columnDef: 'active' }, header: 'pipelineAllData.PipelineTopicsComponent.active', class: 'text-center', activeStatus: true },
    // { columnDef: 'expand' }, header: 'pipelineAllData.PipelineTopicsComponent.expand_for_events', class: 'text-center', disableSort: true }
  ]
  tableDataString: string = '';

  @Input("tableData") tableData = [];
  @Output('action') action: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  @ViewChild(ClusterEventDetailsComponent, { static: false }) clusterEventDetailsComponent: ClusterEventDetailsComponent;

  constructor(private router: Router) { }

  ngOnInit(): void { }

  ngAfterViewInit() {
    this.tableColumns = [
      { columnDef: 'pipelineName', header: 'instance_Name' },
      { columnDef: 'noOfEvents', header: 'last_Processed_Time' },
      { columnDef: 'status', header: 'min_CPU' },
      { columnDef: 'active', header: 'max_CPU' },
    ]
  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.tableData) {
      this.tableData = changes.tableData.currentValue;
      this.setTableData();
    }
  }

  clusterEventAction(event) {
    this.action.emit(event);
  }

  setTableData() {
    this.tableDataString = JSON.stringify(this.tableData);
    if (this.commonListTableComponent) {
      this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
      this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator;
    }
  }

  actionControl(event) {
    if (event.action === "expandedRow") {
      this.clusterEventDetailsComponent.listData(event.selectedRow)
    }
    if (event.action) {
      switch (event.action) {
        case 'click': this.openPipeline(event.data.pipelineId);
          break;
        default: break;
      }
    } else if (event === 'delete') { }
  }

  openPipeline(id) {
    this.router.navigateByUrl(`${"/editor"}?id=${id}`);
  }

  applyFilter(event) {
    if (event) {
      this.tableData = JSON.parse(this.tableDataString);
      this.tableData = this.tableData.filter(item => JSON.stringify(item).includes(event.trim().toLowerCase()))
      this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
      this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
    }
  }
}