import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClusterTopicsService } from '../../../../modules/service/cluster-topics.service';
import { CommonListTableComponent } from '../../../../shared/components/common-list-table/common-list-table.component';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { KafkaTopicMessagesComponent } from '../../../../shared/components/common-list-table/kafka-topic-messages/kafka-topic-messages.component';

@Component({
  selector: 'app-topic-messages',
  templateUrl: './topic-messages.component.html',
  styleUrls: ['./topic-messages.component.css']
})
export class TopicMessagesComponent implements OnInit {
  loader: boolean;
  topicName: string = ''
  @ViewChild('timeStamp') timeStamp: TemplateRef<any>;
  @ViewChild('message') message: TemplateRef<any>;
  @ViewChild(KafkaTopicMessagesComponent, { static: false }) kafkaTopicMessagesComponent: KafkaTopicMessagesComponent;


  tableColumns = [
    // { columnDef: 'offset', style: { width: '20%' }, header: 'pipelineAllData.sameNames.offset' },
    // { columnDef: 'inPartition', style: { width: '20%' }, header: 'pipelineAllData.sameNames.partitions', class: 'text-center' },
    // { columnDef: 'timeStamp', style: { width: '20%' }, header: 'pipelineAllData.matOption.timestamp', class: 'text-center', format: { pipe: 'medium' } },
    // { columnDef: 'message', style: { width: '40%' }, header: 'pipelineAllData.sameNames.preview', class: 'text-center', stringLength: true },
    // { columnDef: 'expand', disableSort: false },
  ]
  tableData: any[] = [];
  tableDataString: string = '';
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  constructor(private clusterTopicsService: ClusterTopicsService, private snackbarservice: SnackBarService, private route: ActivatedRoute, private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.topicName = id;
      }
    });
    if (this.topicName) {
      this.getTopicOverview()
    }
  }

  actionControl(event) {
    if (event.action === "expandedRow")
      this.kafkaTopicMessagesComponent?.setQueryData(event.selectedRow);
  }

  ngAfterViewInit(): void {
    this.tableColumns = [
      { columnDef: 'offset', header: 'Offset', style: { width: '10%' } },
      { columnDef: 'inPartition', header: 'InPartition', style: { width: '5%' } },
      { columnDef: 'timeStamp', header: 'TimeStamp', template: this.timeStamp, style: { width: '25%' } },
      { columnDef: 'message', header: 'Message', template: this.message, style: { width: '60%' } },
    ]
  }

  applyFilter(data) {
    if (this.commonListTableComponent && data)
      this.commonListTableComponent.dataSource.filter = data.trim().toLowerCase();
  }

  getTopicOverview() {
    this.loader = true;
    this.clusterTopicsService.getTopicMessages(this.topicName).subscribe(result => {
      if (result.success) {
        const data = result.data.map(element => { return { ...element, _stringLength: 40 } });
        this.tableData = data;
        this.tableDataString = JSON.stringify(this.tableData);
        // this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
        // this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
      }
      this.loader = false;
    }, (error) => {
      this.loader = false;
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_get_topic_messages`), "Try Again!", { type: "error", });
    });
  }

  resetFilter() {
    if (this.commonListTableComponent)
      this.commonListTableComponent.dataSource.filter = '';
  }
}
