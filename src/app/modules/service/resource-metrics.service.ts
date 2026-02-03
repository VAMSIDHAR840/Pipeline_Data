import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable({
  providedIn: 'root'
})
export class ResourceMetricsService {
  private static url: string = window['base_url'];
  private spacekey: string;
  private userId: string;

  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage['bvz_spacekey'];
    this.userId = sessionStorage['bvz_userid'];
  }

  getLiveResourceMetrics() {
    return this.http.invoke({
      method: 'GET',
      url: ResourceMetricsService.url,
      path: `api/v1/resourceMetrics/getLiveResourceMetrics/${this.spacekey}/${this.userId}`,
    });
  }

  getResourceMetricsPods(podType, time?) {
    const timeRange = (time && (time?.start || time?.end)) ? `?startTime=${time.start}&endTime=${time.end}` : ''
    return this.http.invoke({
      method: 'GET',
      url: ResourceMetricsService.url,
      path: `api/v1/resourceMetrics/getTypeBasedMetricsData/${this.spacekey}/${podType}${timeRange}`,
    });
  }

  getResourceMetricsPodDetails(pod, type, time?) {
    const timeRange = (time && (time?.start || time?.end)) ? `?startTime=${time.start}&endTime=${time.end}` : ''
    if (type === 'live' || type === 'pod') {
      return this.http.invoke({
        method: 'GET',
        url: ResourceMetricsService.url,
        path: `api/v1/resourceMetrics/getLiveMetricsHistoricData/${this.spacekey}/${pod.nodeName}${timeRange}`,
      });
    } else if (type === 'resource') {
      return this.http.invoke({
        method: 'POST',
        url: ResourceMetricsService.url,
        path: `api/v1/resourceMetrics/getLiveMetricsHistoricNodeData`,
        body: { nodeName: pod.nodeName, spaceKey: this.spacekey, startTime: time.start, endTime: time.end, name: pod.name, nodeDbType: type }
      });
    } else if (type === 'nodeMetrics') {
      return this.http.invoke({
        method: 'POST',
        url: ResourceMetricsService.url,
        path: `api/v1/resourceMetrics/getHourlyUsageOfMachine`,
        body: { nodeName: pod.nodeName, spaceKey: this.spacekey, startTime: time.start, endTime: time.end, }
      });
    } else {
      return this.http.invoke({
        method: 'GET',
        url: ResourceMetricsService.url,
        path: `api/v1/resourceMetrics/getIdBasedMetricsData/${this.spacekey}/${pod.nodeName}/${pod.type}${timeRange}`,
      });
    }
  }

  // getResourceMetricsPodDetailsLive(podName) {
  //   return this.http.invoke({
  //     method: 'GET',
  //     url: ResourceMetricsService.url,
  //     path: `api/v1/resourceMetrics/getLiveMetricsHistoricData/${this.spacekey}/${podName}`,
  //   });
  // }

  getK8sNodesDetails() {
    return this.http.invoke({
      method: 'GET',
      url: ResourceMetricsService.url,
      path: `api/v1/plat/getK8sNodesDetails/${this.spacekey}`,
    });
  }

  getAllPodsDetailsOfNode(node, time) {
    return this.http.invoke({
      method: 'POST',
      url: ResourceMetricsService.url,
      path: `api/v1/plat/getAllPodsDetailsOfNode`,
      body: { nodeName: node, spaceKey: this.spacekey, startTime: time.start, endTime: time.end, }
    });
  }

  getNamespaceBasedK8sSecrets() {
    return this.http.invoke({
      method: 'GET',
      url: ResourceMetricsService.url,
      path: `api/v1/plat/getNamespaceBasedK8sSecrets/${this.spacekey}/${this.userId}`,
    });
  }
}
