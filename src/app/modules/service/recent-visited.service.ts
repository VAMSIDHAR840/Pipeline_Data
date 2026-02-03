import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable({
  providedIn: 'root'
})
export class RecentVisitedService {
  private static url: string = window['base_url'];
  private spacekey: string;
  private userId: string;

  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage['bvz_spacekey'];
    this.userId = sessionStorage['bvz_userid'];
  }

  getrecentVisited() {
    return this.http.invoke({
      method: 'GET',
      url: RecentVisitedService.url,
      path: `api/v1/recentlyVisitedPipelineAndJobs/getTopVisits/${this.userId}/${this.spacekey}`,
      serviceName:"getTopVisits",
      consumerName:"BIZVIZPIPELINE",
      body:{},
      byPassPlugin:true
    });
  }

  setRecentVisited(data) {
    return this.http.invoke({
      method: 'PUT',
      url: RecentVisitedService.url,
      path: '/api/v1/recentlyVisitedPipelineAndJobs',
      body: {
        userId: this.userId,
        spaceKey: this.spacekey,
        referencedId: data.id,
        referencedName: data.name,
        timeOfVisit: new Date()
      },
      serviceName:"saveOrUpdateTopVisits",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true
    });
  }

}
