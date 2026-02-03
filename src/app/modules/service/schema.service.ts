import { Injectable } from "@angular/core";
import { HttpRequestService } from "../../core/http/request.service";

@Injectable()
export class SchemaService {
  private spacekey: string;
  private userId: string;
  private static url: string = window["base_url"];

  constructor(private http: HttpRequestService) {
    this.spacekey = sessionStorage["bvz_spacekey"];
    this.userId = sessionStorage["bvz_userid"];
  }

  // getSchema(object) {
  //   return this.http.invoke({
  //     method: "POST",
  //     url: SchemaService.url,
  //     path: `/api/v1/spark/generateSchema`,
  //     body: object
  //   });
  // }

  getSchema(name: string) {
    return this.http.invoke({
      method: "GET",
      url: SchemaService.url,
      path: `/api/v1/pipeline/getSchema/${name}`,
      serviceName:"getSchema",
      consumerName:"BIZVIZPIPELINE",
      body:{"eventName":name},
      byPassPlugin:true
    })
  }
}
