import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
} from "@angular/core";
import { EditorService } from "../../editor/workflow-editor/editor.service";
import { ComponentConfigurationService } from "../../service/component-configuration.service";
import { EventService } from "../../service/event.service";
import { TranslatePipeService } from "../../../core/services/translate-service/translate-pipe.service";

interface IComponent {
  name: string;
  icon: string;
  version: string; //container image version
  failoverEvent: string; //either event name or NA
  driver?: string;
  host?: string;
}

@Component({
  selector: "app-hover-component",
  templateUrl: "./hover-component.component.html",
  styleUrls: ["./hover-component.component.css"],
})
export class HoverComponent implements OnInit, OnChanges, AfterViewInit {
  @Input("hoverComponent") hoverComponent: any;
  @Output("close") closeHoverDiv = new EventEmitter();
  @Output("clearTimeout") clearTimeout = new EventEmitter();

  componentId: string = "";
  component = null;
  isMouseEntered = null;

  constructor(
    private _editorService: EditorService,
    private _componentConfigurationService: ComponentConfigurationService,
    private _eventService: EventService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.hoverComponent.firstChange) {
      const componentDetailDiv =
        document.getElementsByClassName("component-detail")[0];
      componentDetailDiv.classList.remove("animation-fade-in");
      this.ngOnInit();
    }
  }

  ngOnInit(): void {
    this.componentId = this.hoverComponent.type.UiId;
    if (this.isComponent(this.hoverComponent)) {
      this.getComponentData();
    } else {
      this.getEventData();
    }

    this.setStyle();

    const componentDetailDiv = document.getElementsByClassName(
      "component-detail"
    )[0] as HTMLElement | null;
    componentDetailDiv.addEventListener("mouseenter", () => {
      if (!this.isMouseEntered) {
        this.clearTimeout.emit();
        this.isMouseEntered = true;
      }
    });
    componentDetailDiv.addEventListener("mouseleave", () => {
      if (this.isMouseEntered) {
        this.closeHoverDiv.emit();
        this.isMouseEntered = false;
      }
    });
  }

  ngAfterViewInit(): void {
    this.setStyle();
  }

  setStyle() {
    const onHoverComponentDiv = document
      .getElementsByClassName(this.componentId)[0]
      .getBoundingClientRect();
    const componentDetailDiv = document.getElementsByClassName(
      "component-detail"
    )[0] as HTMLElement | null;
    const componentDetailDivDimension =
      componentDetailDiv.getBoundingClientRect();

    const dpEditorContainer = document
      .getElementById("dp-editor-container")
      .getBoundingClientRect();

    const paddingArea = 22;

    componentDetailDiv.style.left = `${onHoverComponentDiv.x}px`;
    componentDetailDiv.style.setProperty(
      "--arrowLeft",
      `${onHoverComponentDiv.width / 2 - 7.5}px`
    );

    // Set top or bottom style
    const topValue =
      onHoverComponentDiv.top -
      componentDetailDivDimension.height -
      paddingArea;
    const bottomValue =
      onHoverComponentDiv.bottom +
      componentDetailDivDimension.height +
      paddingArea;
    if (bottomValue < dpEditorContainer.bottom + paddingArea) {
      componentDetailDiv.style.top = `${onHoverComponentDiv.bottom + paddingArea
        }px`;
      componentDetailDiv.classList.add("animation-fade-in-bottom");
      componentDetailDiv.classList.remove("animation-fade-in-top");
      componentDetailDiv.style.setProperty(
        "--border-bottom",
        "18px solid #FFF"
      );
      componentDetailDiv.style.setProperty("--border-top", "none");
      componentDetailDiv.style.setProperty("--arrowTop", "-18px");
    } else {
      componentDetailDiv.style.setProperty("--border-bottom", "none");
      componentDetailDiv.style.setProperty("--border-top", "18px solid #FFF");
      componentDetailDiv.style.top = `${topValue}px`;
      componentDetailDiv.classList.add("animation-fade-in-top");
      componentDetailDiv.classList.remove("animation-fade-in-bottom");
      componentDetailDiv.style.setProperty(
        "--arrowTop",
        `${componentDetailDivDimension.height}px`
      );
    }

    // Set left or right positions
    const leftValue =
      onHoverComponentDiv.x +
      onHoverComponentDiv.width / 2 -
      componentDetailDivDimension.width / 2;
    if (leftValue < dpEditorContainer.left + paddingArea) {
      componentDetailDiv.style.left = `${dpEditorContainer.left + paddingArea
        }px`;
      componentDetailDiv.style.setProperty("--arrowLeft", "25px");
    } else {
      const rightValue =
        onHoverComponentDiv.x +
        onHoverComponentDiv.width / 2 +
        componentDetailDivDimension.width / 2;
      if (rightValue > dpEditorContainer.right - paddingArea) {
        componentDetailDiv.style.left = `${dpEditorContainer.right -
          paddingArea -
          componentDetailDivDimension.width
          }px`;
        componentDetailDiv.style.setProperty(
          "--arrowLeft",
          `${componentDetailDivDimension.width - 25 * 2}px`
        );
      } else {
        componentDetailDiv.style.left = `${leftValue}px`;
        componentDetailDiv.style.setProperty(
          "--arrowLeft",
          `${componentDetailDivDimension.width / 2 - 9}px`
        );
      }
    }
  }

  isComponent(detail) {
    return !detail.type.eventName;
  }

  getEventData() {
    const event = { ...this.hoverComponent.type };
    let eventDuration = "";
    if (event.eventType !== "dbsync") {
      switch (event.eventDuration) {
        case "4":
          eventDuration = "Short (4 hours)";
          break;
        case "8":
          eventDuration = "Medium (8 hours)";
          break;
        case "12":
          eventDuration = "Half Day (12 hours)";
          break;
        case "24":
          eventDuration = "Full Day (24 hours)";
          break;
        case "48":
          eventDuration = "Long (48 hours)";
          break;
        case "168":
          eventDuration = "Week (168 hours)";
          break;
        default:
          eventDuration = "Week (168 hours)";
      }
    }
    const uiEvents = sessionStorage.getItem('ui.event');
    const eventList = JSON.parse(uiEvents);
    const eventFromService = eventList?.filter(e => e.displayName === event.eventName)[0]

    this.component = {
      success: true,
      isEvent: true,
      name: event.displayName,
      duration: eventDuration,
      partition: eventFromService ? eventFromService.actualPartitions : event.partitions,
    };
  }

  getComponentData() {
    const componentData = this._editorService.getComponentDataById(
      this.componentId
    );
    if (componentData.success) {
      const componentConfiguration =
        this._componentConfigurationService.getComponentConfigByInstanceId(
          componentData.data.data.data.componentInstanceId
        );
      this.component = {
        success: true,
        name: this.hoverComponent?.type?.name,
        description: componentData.data.data.data.componentDesc,
        version: componentData.data.data.data.containerImageVersion,
        failoverEvent: componentData.data.data.data.onFailure,
        batchWindow: componentData.data.data.data.batchWindow,
        configuration: this.getComponentBeautifyConfiguration(
          componentConfiguration
        ),
        deploymentType: componentConfiguration?.deploymentType,
      };
    } else {
      this.component = {
        success: false,
        message: this.TranslatePipeService.BDBtranslateService('pipelineAllData.sameNames.Please configure the component and save the pipeline'),
      };
    }
  }

  getComponentBeautifyConfiguration(componentConfiguration) {
    let configuration = [];
    if (componentConfiguration?.deploymentType === "spark") {
      configuration = [
        {
          label: "Driver",
          config: [
            {
              key: "Core",
              value: componentConfiguration.configuration.driver.core,
            },
            {
              key: "Memory",
              value: componentConfiguration.configuration.driver.memory,
            },
          ],
        },
        {
          label: "Executor",
          config: [
            {
              key: "Core",
              value: componentConfiguration.configuration.executor.core,
            },
            {
              key: "Memory",
              value: componentConfiguration.configuration.executor.memory,
            },
            {
              key: "Instance",
              value: componentConfiguration.configuration.executor.instances,
            },
            {
              key: "Max Instances",
              value: componentConfiguration.configuration.executor.maxInstances,
            },
          ],
        },
      ];
    } else if (componentConfiguration?.deploymentType === "docker") {
      configuration = [
        {
          label: "Request",
          config: [
            {
              key: "Memory",
              value: componentConfiguration.configuration.request.memory,
            },
            {
              key: "CPU",
              value: componentConfiguration.configuration.request.cpu,
            },
            {
              key: "Instance",
              value: componentConfiguration.configuration.request.instances,
            },
          ],
        },
        {
          label: "Limit",
          config: [
            {
              key: "Memory",
              value: componentConfiguration.configuration.limit.memory,
            },
            {
              key: "CPU",
              value: componentConfiguration.configuration.limit.cpu,
            },
            {
              key: "Max Instances",
              value: componentConfiguration.configuration.limit.maxInstances,
            },
          ],
        },
      ];
    }
    return configuration;
  }
}
