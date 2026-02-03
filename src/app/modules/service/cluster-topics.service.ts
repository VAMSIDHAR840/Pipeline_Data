import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class ClusterTopicsService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getkafkaClusterInfo() {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: 'api/v1/pipeline/kafkaClusterInfo',
            serviceName:"getKafkaClusterInfo",
            consumerName:"BIZVIZPIPELINE",
            body:{},
            byPassPlugin:true
        });
    }

    getTopicsOnCluster(spacekey) {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: `api/v1/events/getTopicsOnCluster/${spacekey}`,
            serviceName:"getTopicsOnCluster",
            consumerName:"BIZVIZPIPELINE",
            body:{"spaceKey":spacekey},
            byPassPlugin:true
        });
    }

    deleteAllTopics(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: ClusterTopicsService.url,
            path: `api/v1/events/deleteAllTopics/${id}`,
            serviceName:"deleteAllTopics",
            consumerName:"BIZVIZPIPELINE",
            body:{"pipelineId":id},
            byPassPlugin:true
        });
    }

    flushAllEvents(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: ClusterTopicsService.url,
            path: `api/v1/events/flushAll/${id}`,
            serviceName:"flushAllEvents",
            consumerName:"BIZVIZPIPELINE",
            body:{"pipelineId":id},
            byPassPlugin:true
        });
    }

    getAllTopics() {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: `api/v1/pipeline/getAllTopics`
        });
    }

    getPreviewDataOfTopic(topicName) {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: `api/v1/pipeline/getPreviewDataOfTopic/${topicName}`,
            serviceName:"getPreviewDataOfTopic",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"topicName":topicName}
        });
    }

    getTopicMessages(topicName) {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: `api/v1/pipeline/getTopicMessages/${topicName}`,
            serviceName:"getTopicMessages",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"topicName":topicName}
        });
    }

    getTopicConsumer(topicName) {
        return this.http.invoke({
            method: 'GET',
            url: ClusterTopicsService.url,
            path: `api/v1/pipeline/getTopicConsumer/${topicName}`,
            serviceName:"getTopicConsumer",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{"topicName":topicName}
        });
    }
}
