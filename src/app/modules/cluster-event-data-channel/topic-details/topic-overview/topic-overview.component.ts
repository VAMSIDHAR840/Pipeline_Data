import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { ClusterTopicsService } from '../../../../modules/service/cluster-topics.service';
import { ActivatedRoute } from '@angular/router';
import { CommonListTableComponent } from '../../../../shared/components/common-list-table/common-list-table.component';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-topic-overview',
  templateUrl: './topic-overview.component.html',
  styleUrls: ['./topic-overview.component.css']
})
export class TopicOverviewComponent implements OnInit , AfterViewInit {
  loader: boolean;
  overViewData: any;
  topicName: string = ''

  tableColumns = [
  //   { columnDef: 'partition', header: 'pipelineAllData.sameNames.partitions', class: 'text-center' },
  //   { columnDef: 'startOffset', header: 'pipelineAllData.sameNames.start_Offset', class: 'text-center' },
  //   { columnDef: 'endOffset', header: 'pipelineAllData.sameNames.end_Offset', class: 'text-center' },
  //   { columnDef: 'recordsPerPartition', header: 'pipelineAllData.TopicOverviewComponent.partitions_Messages', class: 'text-center' },
  //   { columnDef: 'replicasPerPartition', header: 'pipelineAllData.TopicOverviewComponent.replicas', class: 'text-center' },
  //   { columnDef: 'sizePerMsg', header: 'pipelineAllData.sameNames.message_Size', class: 'text-center' }
  ]
  tableData: any[] = [];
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

  ngAfterViewInit():void{
    this.tableColumns = [
      { columnDef: 'partition', header: 'Partitions' },
      { columnDef: 'startOffset', header: 'Start Offset' },
      { columnDef: 'endOffset', header: 'End Offset' },
      { columnDef: 'recordsPerPartition', header: 'Partitions Messages' },
      { columnDef: 'replicasPerPartition', header: 'Replicas' },
      { columnDef: 'sizePerMsg', header: 'Message Size' }
    ]
  }

  getTopicOverview() {
    this.loader = true;
    this.clusterTopicsService.getPreviewDataOfTopic(this.topicName).subscribe(result => {
      this.overViewData = result.data[0]
      this.tableData = [];
      Object.keys(this.overViewData.startOffset).forEach(partition => {
        this.tableData.push({
          startOffset: this.overViewData.startOffset[partition],
          endOffset: this.overViewData.endOffset[partition],
          recordsPerPartition: this.overViewData.recordsPerPartition[partition],
          replicasPerPartition: this.overViewData.replicasPerPartition[partition],
          sizePerMsg: this.overViewData.sizePerMsg[partition.charAt(partition.length - 1)],
          partition: partition.charAt(partition.length - 1)
        });
      });
      this.tableData = this.tableData.sort((a, b) => a.partition - b.partition)
      this.loader = false;
    }, (error) => {
      this.loader = false;
      this.snackbarservice.open( this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_get_topic_details`) , "Try Again!", { type: "error", });
    });
  }
}
