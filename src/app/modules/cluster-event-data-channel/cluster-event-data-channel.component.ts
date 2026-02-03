import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { ClusterTopicsService } from '../service/cluster-topics.service';
import { EventTopicsComponent } from './event-topics/event-topics.component';
import { PipelineTopicsComponent } from './pipeline-topics/pipeline-topics.component';
import { TopicDetailsComponent } from './topic-details/topic-details.component';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-cluster-event-data-channel',
  templateUrl: './cluster-event-data-channel.component.html',
  styleUrls: ['./cluster-event-data-channel.component.css']
})
export class ClusterEventDataChannelComponent implements OnInit {
  pipelineTopics: any[] = []
  hideSearch: boolean = false;
  loader1: boolean = false;
  loader2: boolean = false;
  topicName: string = '';
  constructor(private router: Router,
    private route: ActivatedRoute,
    private clusterTopicsService: ClusterTopicsService,
    private snackbarservice: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }
  @ViewChild(SearchBarComponent) searchBarComponent: SearchBarComponent
  @ViewChild(EventTopicsComponent) eventTopicsComponent: EventTopicsComponent
  @ViewChild(PipelineTopicsComponent) pipelineTopicsComponent: PipelineTopicsComponent
  @ViewChild(TopicDetailsComponent) topicDetailsComponent: TopicDetailsComponent
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params && params?.id) {
        this.topicName = params?.id
        this.hideSearch = true;
      } else {
        this.topicName = '';
        this.hideSearch = false
      }
    });
  }

  ngAfterViewInit() {
    this.getClusterData();
  }

  hideSearchAction(ev) {
    this.hideSearch = ev != 1 ? true : false;
  }

  navigate() {
    this.router.navigateByUrl('cannelClusterEvents');
  }

  refresh() {
    if (!this.topicName) {
      this.getClusterData();
    } else if (this.topicName && this.topicDetailsComponent) {
      this.topicDetailsComponent.refreshDatas();
    }
  }

  onRadioChange(ev) {
    this.hideSearch = false;
    this.searchBarComponent?.reset();
    this.navigate();
  }

  applyFilter(event) {
    if (!this.topicName && this.pipelineTopicsComponent) {
      this.pipelineTopicsComponent.applyFilter(event);
    } else if (this.topicName && this.topicDetailsComponent) {
      this.topicDetailsComponent.applyFilter(event);
    }
  }

  getClusterData() {
    this.loader1 = true;
    this.pipelineTopics = [];
    const pipelineEvents = [];
    this.clusterTopicsService.getTopicsOnCluster(sessionStorage["bvz_spacekey"]).subscribe((resp) => {
      if (resp && resp.success) {
        resp.data.forEach((pipeline) => {
          pipelineEvents.unshift({
            pipelineName: pipeline.pipelineName,
            pipelineId: pipeline.pipelineId,
            noOfEvents: pipeline.events ? pipeline.events.length : 0,
            status: pipeline.isRunning,
            active: pipeline.isActive,
            events: pipeline.events,
          });
        });
        this.pipelineTopics = pipelineEvents;
      } else {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.unable_to_get_topics`), "Try Again!", { type: "error", });
      }
      this.loader1 = false;
    }, (error) => {
      this.loader1 = false;
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_get_topics`), "Try Again!", { type: "error", });
    });
  }
}