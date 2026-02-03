import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ClusterEventDataChannelComponent } from './cluster-event-data-channel.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MaterialModule } from '../../material.module';
import { DataChannelComponent } from './data-channel/data-channel.component';
import { ClusterTopicsService } from '../service/cluster-topics.service';
import { EventTopicsComponent } from './event-topics/event-topics.component';
import { PipelineTopicsComponent } from './pipeline-topics/pipeline-topics.component';
import { TopicOverviewComponent } from './topic-details/topic-overview/topic-overview.component';
import { TopicDetailsComponent } from './topic-details/topic-details.component';
import { TopicConsumerComponent } from './topic-details/topic-consumer/topic-consumer.component';
import { TopicMessagesComponent } from './topic-details/topic-messages/topic-messages.component';
import { ComponentLibraryModule } from 'component-library';

const routes: Routes = [
  {
    path: '', component: ClusterEventDataChannelComponent,
  },
];

@NgModule({
  declarations: [
    ClusterEventDataChannelComponent,
    DataChannelComponent,
    EventTopicsComponent,
    PipelineTopicsComponent,
    TopicOverviewComponent,
    TopicDetailsComponent,
    TopicConsumerComponent,
    TopicMessagesComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    MaterialModule,
    RouterModule.forChild(routes),
    ComponentLibraryModule
  ],
  providers: [
    ClusterTopicsService,
    DatePipe
  ]
})
export class ClusterEventDataChannelModule { }
