import { Injectable } from "@angular/core";
import { HttpRequestService } from "../../core/http/request.service";

@Injectable()
export class ComponentConfigurationService {
  private static url: string = window["base_url"];
  private static allComponentConfig = [];
  private static componentConfigRaw = [];
  constructor(private http: HttpRequestService) {}

  setDPComponentConfig(dpid: string) {
    this.http
      .invoke({
        method: "GET",
        url: ComponentConfigurationService.url,
        path: ``,
        consumerName:"BIZVIZPIPELINE",
        serviceName:"getComponentConfigForPipeline",
        body:{"pipelineId":dpid},
        byPassPlugin:true
      })
      .subscribe((result) => {
        if (result.success) {
          const conmponentConfigArr = [];
          result.data.forEach((component) => {
            const componentConfig = {
              instanceId: component.componentInstId,
            };
            const deploymentType = component.deploymentType;
            const configurationType = component.configurationType;
            const invocationMethodType = component.invocationMethodType;
            componentConfig["deploymentType"] = deploymentType;
            componentConfig["configuration"] =
              component.configuration.confDetails[configurationType][
                invocationMethodType
              ][`${deploymentType === "spark" ? "spark" : "nonspark"}`];
            conmponentConfigArr.push(componentConfig);
          });
          ComponentConfigurationService.allComponentConfig =
            conmponentConfigArr;
        }
      });
  }

  setComponentConfiguration(components) {
    ComponentConfigurationService.componentConfigRaw = components;
  }
  getComponentConfigurationByUuID(uuiD: string) {
    return ComponentConfigurationService.componentConfigRaw.filter(
      (component) => (
        component.uiId === uuiD
      )
    )[0];
  }

  getDPComponentConfig(dpid: string) {
    return this.http.invoke({
      method: "GET",
      url: ComponentConfigurationService.url,
      path: ``,
      serviceName:"getComponentConfigForPipeline",
      byPassPlugin:true,
      consumerName:"BIZVIZPIPELINE",
      body:{"pipelineId":dpid}
    });
  }

  updateComponentConfigByInstanceId(componentConfigData) {
    for(let i=0;i<ComponentConfigurationService.allComponentConfig.length;i++) {
      const componentInstanceId = ComponentConfigurationService.allComponentConfig[i].instanceId;
      if(componentInstanceId === componentConfigData.instanceId) {
        ComponentConfigurationService.allComponentConfig[i] = componentConfigData;
        break;
      }
    }
  }

  getComponentConfigByInstanceId(id = null) {
    return id
      ? ComponentConfigurationService.allComponentConfig.filter(
          (component) => component.instanceId === id
        )[0]
      : ComponentConfigurationService.allComponentConfig;
  }

  getComponentConfig(id) {
    return this.http.invoke({
      method: "GET",
      url: ComponentConfigurationService.url,
      path: ``,
      consumerName:'BIZVIZPIPELINE',
      serviceName:'getPipelineComponentConfig',
      byPassPlugin:true,
      body:{"uiId":id}
    });
  }

  updateComponentConfig(body) {
    return this.http.invoke({
      method: "PUT",
      url: ComponentConfigurationService.url,
      path: "api/v1/pipeline/updateComponentConfig",
      body: body,
      serviceName:"updateComponentConfig",
      consumerName:"BIZVIZPIPELINE",
      byPassPlugin:true,
      headers:{"docid": body.pipelineId}
    });
  }
}
