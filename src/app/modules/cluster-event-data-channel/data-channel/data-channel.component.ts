import { Component, OnInit } from '@angular/core';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { ClusterTopicsService } from '../../service/cluster-topics.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-data-channel',
  templateUrl: './data-channel.component.html',
  styleUrls: ['./data-channel.component.css']
})
export class DataChannelComponent implements OnInit {
  loader: boolean;
  channelData: any;
  constructor(
    private clusterTopicsService: ClusterTopicsService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService,
  ) { }

  ngOnInit(): void {
    this.getDataChannel()
  }

  getDataChannel() {
    this.loader = true;
    this.channelData = null
    this.clusterTopicsService.getkafkaClusterInfo().subscribe(
      (data) => {
        if (data && data.success) {
          this.channelData = data.data;
          this.channelData.brokerInfos = Object.keys(data.data.brokerInfo)
          this.loader = false;
        }
      },
      (error) => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
        this.loader = false;
      }
    );
  }

}
