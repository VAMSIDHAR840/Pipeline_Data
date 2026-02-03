import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { CommonListTableComponent } from '../../../shared/components/common-list-table/common-list-table.component';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-event-topics',
  templateUrl: './event-topics.component.html',
  styleUrls: ['./event-topics.component.css']
})
export class EventTopicsComponent implements OnInit {
  tableColumns = [
    { columnDef: 'topicName', style: { width: '25%' }, header: 'pipelineAllData.eventTopicsComponent.topic_Name', click: true, tooltip: 'Show details' },
    { columnDef: 'noOfPartitions', style: { width: '20%' }, header: 'pipelineAllData.eventTopicsComponent.number_of_Partitions', class: 'text-center' },
    { columnDef: 'noOfMessages', style: { width: '20%' }, header: 'pipelineAllData.eventTopicsComponent.number_of_Messages', class: 'text-center' },
    { columnDef: 'replicationFactor', style: { width: '20%' }, header: 'pipelineAllData.eventTopicsComponent.replication_Factor', class: 'text-center' },
    { columnDef: 'sizeOfMessage', style: { width: '20%' }, header: 'pipelineAllData.eventTopicsComponent.message_Size', class: 'text-center' },//2
  ]
  tableDataString: string = '';
  @Input("tableData") tableData = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;

  constructor(private router: Router) { }

  ngOnInit(): void { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.tableData) {
      this.setTableData();
    }
  }

  setTableData() {
    this.tableDataString = JSON.stringify(this.tableData);
    if (this.commonListTableComponent) {
      this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
      this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator;
    }
  }

  applyFilter(event) {
    if (event) {
      this.commonListTableComponent.dataSource.filter = event.trim().toLowerCase();
    }
  }

  actionControl(event) {
    if (event.action === 'click' && event.data) {
      this.router.navigateByUrl(`cannelClusterEvents?id=${event.data.topicName}`)
    }
  }
}