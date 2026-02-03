import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClusterTopicsService } from '../../../../modules/service/cluster-topics.service';
import { CommonListTableComponent } from '../../../../shared/components/common-list-table/common-list-table.component';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-topic-consumer',
  templateUrl: './topic-consumer.component.html',
  styleUrls: ['./topic-consumer.component.css']
})
export class TopicConsumerComponent implements OnInit {
  loader: boolean;
  topicName: string = ''
  tableColumns = [
    // { columnDef: 'groupId', header: 'pipelineAllData.TopicConsumerComponent.group_ID', style: { width: '33%' }, },
    // { columnDef: 'noOfActiveConsumer', header: 'pipelineAllData.TopicConsumerComponent.active_Consumer', class: 'text-center', style: { width: '33%' }, },
    // { columnDef: 'state', header: 'pipelineAllData.sameNames.state', class: 'text-center', style: { width: '33%' }, },
  ]
  tableData: any[] = [];
  tableDataString: string = '';
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;

  constructor(private clusterTopicsService: ClusterTopicsService,
    private snackbarservice: SnackBarService,
    private route: ActivatedRoute,
    private TranslatePipeService: TranslatePipeService) { }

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

  ngAfterViewInit(): void {
    this.tableColumns = [
      { columnDef: 'groupId', header: 'Group ID' },
      { columnDef: 'noOfActiveConsumer', header: 'Active Consumer' },
      { columnDef: 'state', header: 'State' }
    ]
  }

  getTopicOverview() {
    this.loader = true;
    this.clusterTopicsService.getTopicConsumer(this.topicName).subscribe(result => {
      if (result.success) {
        this.tableData = result.data;
        this.tableDataString = JSON.stringify(this.tableData);
        // this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
        // this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
      }
      this.loader = false;
    }, (error) => {
      this.loader = false;
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_get_topic_consumer`), "Try Again!", { type: "error", });
    });
  }

}
