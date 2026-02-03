import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { TopicMessagesComponent } from './topic-messages/topic-messages.component';
import { TopicOverviewComponent } from './topic-overview/topic-overview.component';
import { TopicConsumerComponent } from './topic-consumer/topic-consumer.component';

@Component({
  selector: 'app-topic-details',
  templateUrl: './topic-details.component.html',
  styleUrls: ['./topic-details.component.css']
})
export class TopicDetailsComponent implements OnInit {
  selectedTabIndex: number = 0;
  constructor() { }
  @Output('hideSearch') hideSearchAction: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild(TopicOverviewComponent, { static: false }) topicOverviewComponent: TopicOverviewComponent;
  @ViewChild(TopicMessagesComponent, { static: false }) topicMessagesComponent: TopicMessagesComponent;
  @ViewChild(TopicConsumerComponent, { static: false }) topicConsumerComponent: TopicConsumerComponent;
  ngOnInit(): void { }

  refreshDatas() {
    if (this.selectedTabIndex === 0 && this.topicOverviewComponent) {
      this.topicOverviewComponent.getTopicOverview();
    } else if (this.selectedTabIndex === 1 && this.topicMessagesComponent) {
      this.topicMessagesComponent.getTopicOverview();
    } else if (this.selectedTabIndex === 2 && this.topicConsumerComponent) {
      this.topicConsumerComponent.getTopicOverview();
    }
  }

  tabChanged(ev) {
    this.hideSearchAction.emit(this.selectedTabIndex);
    this.topicMessagesComponent.resetFilter();
  }

  applyFilter(data) {
    if (data && this.topicMessagesComponent) {
      this.topicMessagesComponent.applyFilter(data);
    }
  }

}