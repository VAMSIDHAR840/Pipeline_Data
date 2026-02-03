import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { SnackBarService } from "./../../core/helper/snack-bar.service";
import { EditorService } from "../editor/workflow-editor/editor.service";
import { ComponentConfigurationService } from "../service/component-configuration.service";
import { PipelineService } from "../service/pipeline.service";
import { WorkflowService } from "../service/workflow.service";
import { FormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import { IPipeline } from "../model/pipeline";
import { forkJoin } from "rxjs";
import { Base64Service } from "../../shared/service/base64.service";
import { MatDialogRef } from "@angular/material/dialog";
import { ExternalService } from "../../core/services/external.service";
import { MatOptionSelectionChange } from "@angular/material/core";

@Component({
  selector: "app-configuration",
  templateUrl: "./configuration.component.html",
  styleUrls: ["./configuration.component.css"],
})
export class ConfigurationComponent implements OnInit {
  @Input("componentData") componentData = null;
  @Output('infoChange') isInfoChanged: EventEmitter<any> = new EventEmitter();
  @Output('closeDrawer') action: EventEmitter<any> = new EventEmitter<any>();

  // Filter
  filter: string = "";

  loader = {
    basicInfo: false,
    configuration: false,
    saveBasicInfo: false,
    saveConfig: false,
  };

  pipelineInfo = {
    id: "",
    name: "",
    isRunning: undefined,
    resourceLimit: undefined,
    pipeline: undefined,
    isBatchPipeline: false
  };

  // Dictionary of component icons
  componentIcons = {};

  // Original Copy of data
  basicInfoComponents = [];
  // Form for basic info
  basicInfoComponentsForm: Array<{
    component: {
      name: string;
      instanceId: string;
      isChanged: boolean;
      invocationTypes: [];
    };
    form: UntypedFormGroup;
  }> = [];

  configWithTotal: any
  totalConfig: any
  // Workflow
  currentWorkflow = null;

  // Configuration Data
  configurationComponents: Array<{
    component: {
      name: string;
      instanceId: string;
      isChanged: boolean;
      uiId: string;
      isValid: boolean;
      deploymentType: string;
      invoType: string
    };
    uiJson: {};
    configData?: {};
    nodePool?: {}
  }> = [];
  configureOptions: string[] = ['Basic Info', 'Configuration']

  pipelineTypeOptions = [
    {
      key: "realtime",
      label: "Real-Time",
    },
    {
      key: "batch",
      label: "Batch",
    },
  ];

  searchValue: string = "";
  searchBasicComponentCount: number = null;
  searchConfigComponentCount: number = null;
  currentTabIndex: number = 0;
  navigatorLan: string = ''

  expandAll: boolean = false;
  classPrimary: string = "biz-btn-primary"
  nodePools: any[] = [];
  nodePoolData: any = null

  constructor(
    private _pipelineService: PipelineService,
    private _snackbarService: SnackBarService,
    private _componentConfigurationService: ComponentConfigurationService,
    private _workflowService: WorkflowService,
    private _editorService: EditorService,
    private _base64Service: Base64Service,
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    public dialogRef: MatDialogRef<ConfigurationComponent>,
    private externalService: ExternalService
  ) { }

  goBack() {
    this.router.navigateByUrl('/pipelines')
  }

  closeDrawer() {
    this.dialogRef.close()
  }

  ngOnInit(): void {
    this.getNodePools()
    this.navigatorLan = navigator.language
    if (this.componentData) {
      this.pipelineInfo.id = this.componentData.pipelineId;
    } else {
      this.route.queryParams.subscribe((params) => {
        if (params.id) {
          this.pipelineInfo.id = params.id;
        }
      });
    }

    this.loader.basicInfo = true;
    this._pipelineService.getPipelineById(this.pipelineInfo.id).subscribe(
      (result) => {
        this.loader.basicInfo = false;
        if (result.success) {
          // Setting pipeline Info
          this.pipelineInfoSetter(result.data);
          // Setting components for basic info functionalities
          this.basicInfoComponents = result.data.components.filter(comp => comp.deploymentType !== 'none');

          // Configuration Component Data
          this.loader.configuration = true;
          this._workflowService.getWorkflowById(this.pipelineInfo.id).subscribe(
            (result) => {
              if (result.success) {
                this.currentWorkflow = result.data.workFlowJson;
                const comPipeline = result.data.workFlowJson["com.pipeline"];
                if (comPipeline !== null) {
                  const components =
                    this._editorService.setPipelineComponentsFromData(
                      comPipeline
                    );
                  // Setting Icons
                  this.setComponentIcon(components);
                  this.searchConfigComponentCount = components.length;

                  components.sort((a, b) => {
                    if (a.data.uiJson.data.type.name.toLowerCase() > b.data.uiJson.data.type.name.toLowerCase()) return 1;
                    if (a.data.uiJson.data.type.name.toLowerCase() < b.data.uiJson.data.type.name.toLowerCase()) return -1;
                    return 0
                  })

                  components.forEach((component) => {
                    // Fetching Partitioning Factor from workflow
                    for (let i = 0; i < this.basicInfoComponents.length; i++) {
                      if (this.basicInfoComponents[i].UiId === component.id) {
                        this.basicInfoComponents[i].partitioningFactor =
                          component.data.data.partitioningFactor;
                        this.basicInfoComponents[i].invocationTypes =
                          component.data.uiJson.data.type.componentUIMetaData
                            .invocationTypes || this.pipelineTypeOptions;
                        break;
                      }
                    }

                    component.data.uiJson.data.type.invocationMethodType =
                      component.data.data.invocationMethodType;
                    if (component.data.data.deploymentType !== 'none') {
                      this.configurationComponents.push({
                        component: {
                          name: component.data.uiJson.data.type.name,
                          instanceId:
                            component.data.uiJson.data.type.componentInstanceId,
                          isChanged: false,
                          uiId: component.id,
                          isValid: true,
                          deploymentType: component.data.data.deploymentType,
                          invoType: component.data.data.invocationMethodType,
                        },
                        uiJson: component.data.uiJson,
                      });
                    }
                  });

                  // Initialize basicInfoForm
                  this.initializeBasicInfoFormArray(this.basicInfoComponents);

                  this._componentConfigurationService
                    .getDPComponentConfig(this.pipelineInfo.id)
                    .subscribe((result) => {
                      this.loader.configuration = false;
                      this.getTotalConfigUsed(result.data)
                      this._componentConfigurationService.setComponentConfiguration(
                        result.data
                      );
                    });
                } else {
                  this.loader.configuration = false;
                }
              } else {
                this._snackbarService.open(
                  result.data || "Configuration data failed to load.",
                  "Please try again",
                  { type: "error" }
                );
              }
            },
            (error) => {
              this.loader.configuration = false;
              this._snackbarService.open(
                "Configuration data failed to load.",
                "Please try again",
                { type: "error" }
              );
            }
          );
        } else {
          this._snackbarService.open(
            result.data || "Pipeline failed to load",
            "Please refresh",
            { type: "error" }
          );
        }
      },
      (error) => {
        this._snackbarService.open(
          "Pipeline failed to load",
          "Please refresh",
          { type: "error" }
        );
        this.loader.basicInfo = false;
      }
    );
  }

  getTotalConfigUsed(configData) {
    this.configWithTotal = {};
    this.totalConfig = {
      totalCpuUsed: 0,
      totalCpuLimit: 0,
      totalMemoryUsed: 0,
      totalMomoryLimit: 0
    }
    for (let component of configData) {
      for (let i = 0; i < this.configurationComponents.length; i++) {
        if (
          this.configurationComponents[i].component.instanceId === component.componentInstId
        ) {
          if (component?.executionDetails?.nodepool) {
            const dynamicKey = component?.executionDetails?.nodepool ? Object?.keys(component.executionDetails.nodepool)[0] : undefined
            this.configurationComponents[i].nodePool = component.executionDetails.nodepool[dynamicKey]
            this.configurationComponents[i].component.invoType = component.invocationMethodType
            break;
          }
        }
      }
      const componentConfig = {
        instanceId: component.componentInstId,
        deploymentType: '',
        configurationType: '',
        configuration: {},
        totalConfig: {},
      };
      const deploymentType = component.deploymentType;
      const configurationType = component.configurationType;
      const invocationMethodType = component.invocationMethodType;
      componentConfig.deploymentType = deploymentType;
      componentConfig.configurationType = configurationType
      if (deploymentType === "spark") {
        componentConfig.configuration = component.configuration.confDetails[configurationType][invocationMethodType]["spark"];
        const driver = componentConfig.configuration['driver']
        const executor = componentConfig.configuration['executor']
        componentConfig.totalConfig = {
          memLimit: (executor.maxInstances * parseInt(executor.memory)) + parseInt(driver.memory),
          memUsed: (executor.instances * parseInt(executor.memory)) + parseInt(driver.memory),
          cpuLimit: (executor.maxInstances * executor.core) + driver.core,
          cpuUsed: (executor.instances * executor.core) + driver.core
        }
        this.totalConfig.totalCpuUsed = this.totalConfig.totalCpuUsed + componentConfig.totalConfig['cpuUsed'];
        this.totalConfig.totalCpuLimit = this.totalConfig.totalCpuLimit + componentConfig.totalConfig['cpuLimit'];
        this.totalConfig.totalMemoryUsed = this.totalConfig.totalMemoryUsed + componentConfig.totalConfig['memUsed'];
        this.totalConfig.totalMomoryLimit = this.totalConfig.totalMomoryLimit + componentConfig.totalConfig['memLimit'];
      } else if (deploymentType === "docker") {
        componentConfig.configuration = component.configuration.confDetails[configurationType][invocationMethodType]["nonspark"];
        const limit = componentConfig.configuration['limit']
        const request = componentConfig.configuration['request']
        componentConfig.totalConfig = {
          memLimit: limit.maxInstances * parseInt(limit.memory),
          memUsed: request.instances * parseInt(request.memory),
          cpuLimit: (limit.maxInstances * parseInt(limit.cpu)) / 1000,
          cpuUsed: (request.instances * parseInt(request.cpu)) / 1000
        }
        this.totalConfig.totalCpuUsed = this.totalConfig.totalCpuUsed + componentConfig.totalConfig['cpuUsed'];
        this.totalConfig.totalCpuLimit = this.totalConfig.totalCpuLimit + componentConfig.totalConfig['cpuLimit'];
        this.totalConfig.totalMemoryUsed = this.totalConfig.totalMemoryUsed + componentConfig.totalConfig['memUsed'];
        this.totalConfig.totalMomoryLimit = this.totalConfig.totalMomoryLimit + componentConfig.totalConfig['memLimit'];
      }
      this.configWithTotal[component.componentInstId] = componentConfig
    };
  }

  setComponentIcon(components) {
    components.forEach((component) => {
      const data = component.data.uiJson.data.type;
      this.componentIcons[`${data.componentInstanceId}`] =
        data.componentUIMetaData.icon;
    });
  }

  initializeBasicInfoFormArray(components) {
    components.sort((a, b) => {
      if (a.displayName.toLowerCase() > b.displayName.toLowerCase()) return 1;
      if (a.displayName.toLowerCase() < b.displayName.toLowerCase()) return -1;
      return 0;
    })
    components.forEach((component) => {
      const formGroup = this.initializeBasicInfoForm(component);
      this.basicInfoComponentsForm.push({
        component: {
          name: component.displayName,
          instanceId: component.componentInstanceId,
          isChanged: false,
          invocationTypes: component.invocationTypes,
        },
        form: formGroup,
      });
    });
  }

  initializeBasicInfoForm(data, requireCheck: boolean = true) {
    const basicInfoForm = this.fb.group({
      pipelineType: [data.invocationMethodType, Validators.required],
      batchWindow: data.batchWindow || "",
      gracePeriod: [data.gracePeriod || "60", Validators.required],
      failoverEvent: data.onFailure || "",
      deploymentType: data.deploymentType,
      partitioningFactor: data.partitioningFactor || 1,
      isDynamicAllocationEnabled: [data.isDynamicAllocationEnabled || false],
      containerImageVersion: [data.containerImageVersion],
      preConditionCheck: [data.preConditionCheck],
      isSchedule: [data.isScheduled],
      cronExpression: [{ value: data.cronExpression || "", disabled: true }],
      componentDesc: data.componentDesc || "",
    });

    if (requireCheck) {
      basicInfoForm.valueChanges.subscribe(
        (change, instanceId = data.componentInstanceId) => {
          // Changing the data types back to string
          change.batchWindow = !!change.batchWindow
            ? change.batchWindow.toString()
            : "";
          change.gracePeriod = !!change.gracePeriod
            ? change.gracePeriod.toString()
            : "";
          change.partitioningFactor = !!change.partitioningFactor
            ? Number(change.partitioningFactor)
            : 1;

          const originalComponent = this.basicInfoComponents.find(
            (component) => component.componentInstanceId === instanceId
          );
          const originalComponentForm = this.initializeBasicInfoForm(
            originalComponent,
            false
          );
          if (
            JSON.stringify(change) !==
            JSON.stringify(originalComponentForm.value)
          ) {
            for (let i = 0; i < this.basicInfoComponentsForm.length; i++) {
              if (
                this.basicInfoComponentsForm[i].component.instanceId ===
                instanceId
              ) {
                this.basicInfoComponentsForm[i].component.isChanged = true;
                break;
              }
            }
          } else {
            for (let i = 0; i < this.basicInfoComponentsForm.length; i++) {
              if (
                this.basicInfoComponentsForm[i].component.instanceId ===
                instanceId
              ) {
                this.basicInfoComponentsForm[i].component.isChanged = false;
                break;
              }
            }
          }
        }
      );
    }

    return basicInfoForm;
  }

  getNodePools() {
    this.externalService.getNodePool().subscribe(res => {
      this.nodePools = res
    })
  }

  nodePoolselected(key: string, event: MatOptionSelectionChange, instanceId): void {
    if (event?.isUserInput) {
      this.nodePoolData = { key: key, value: event?.source?.value }
      for (let i = 0; i < this.configurationComponents.length; i++) {
        if (instanceId === this.configurationComponents[i].component.instanceId) {
          for (let j = 0; j < this.configurationComponents.length; j++) {
            if (this.configurationComponents[j].component.instanceId === instanceId) {
              if (this.configurationComponents[j].nodePool !== this.nodePoolData.value) {
                this.configurationComponents[j].component.isChanged = true;
                this.configurationComponents[j].nodePool = this.nodePoolData.value
              }
            }
          }
        }
      }
    }
  }

  pipelineInfoSetter(pipeline) {
    this.pipelineInfo.isRunning = pipeline.isRunning;
    this.pipelineInfo.name = pipeline.pipelineDefinition.name;
    this.pipelineInfo.resourceLimit = pipeline.resourceLimit;
    this.searchBasicComponentCount = pipeline.components.length;
    this.pipelineInfo.pipeline = pipeline;
  }

  setConfChangeFlag(instanceId, isChanged) {
    if (!isChanged) {
      for (let i = 0; i < this.configurationComponents.length; i++) {
        if (
          this.configurationComponents[i].component.instanceId === instanceId
        ) {
          this.configurationComponents[i].component.isChanged = true;
          break;
        }
      }
    }
  }

  refreshPage() {
    const currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigateByUrl(currentUrl);
    });
  }

  checkAndRefresh() {
    const basicChanged = this.basicInfoComponentsForm.some(data => data.component.isChanged);
    const configChanged = this.configurationComponents.some(data => data.component.isChanged);
    if (basicChanged || configChanged) {
      setTimeout(() => {
        this.refreshPage();
      }, 400);
    }
  }

  saveInformation() {
    this.saveBasicPipeline();
    this.saveAllComponentConfiguration();
    this.checkAndRefresh()
  }

  saveAllComponentConfiguration() {
    for (let i = 0; i < this.configurationComponents.length; i++) {
      if (
        this.configurationComponents[i].component.isChanged &&
        this.configurationComponents[i].component.isValid
      ) {
        this.saveConfiguration(
          this.configurationComponents[i].component.instanceId
        );
      }
    }
  }
  extractNumber(value: any): number {
    const match = typeof value === 'string' ? value.match(/\d+/) : null;
    return match ? parseInt(match[0], 10) : (typeof value === 'number' ? value : 0);
  }

  saveConfiguration(instanceId) {
    this.loader.saveConfig = true;
    const configurationComponent = this.configurationComponents.filter(
      (component) => component.component.instanceId === instanceId
    )[0];
    if (configurationComponent) {
      const componentConfig =
        this._componentConfigurationService.getComponentConfigurationByUuID(
          configurationComponent.component.uiId
        );
      let invocationMethodType =
        configurationComponent.uiJson["data"].type.invocationMethodType;
      let deploymentType =
        configurationComponent.uiJson["data"].type.deploymentType;
      if (deploymentType !== "spark") {
        deploymentType = "nonspark";
      }
      let configuration =
        componentConfig["configuration"].confDetails[
        this.pipelineInfo.resourceLimit
        ][invocationMethodType][deploymentType];
      let confData = configurationComponent.configData;
      let configData = componentConfig.configuration.confDetails[componentConfig.configurationType][invocationMethodType][deploymentType]
      if (!confData && deploymentType !== "spark") {
        const dockedConfig = {
          limit: [
            {
              cpu: this.extractNumber(configData.limit.cpu),
              memory: this.extractNumber(configData.limit.memory),
              maxInstances: configData.limit.maxInstances ?? ""
            }
          ],
          request: [
            {
              cpu: this.extractNumber(configData.request.cpu),
              memory: this.extractNumber(configData.request.memory),
              instances: configData.request.instances ?? ""
            }
          ]
        };
        confData = dockedConfig
      } else if (!confData && deploymentType === "spark") {
        const sparkConfig = {
          driver: [
            {
              core: this.extractNumber(configData.driver.core),
              corelimit: this.extractNumber(configData.driver.corelimit),
              memory: this.extractNumber(configData.driver.memory)
            }
          ],
          executor: [
            {
              core: this.extractNumber(configData.executor.core),
              memory: this.extractNumber(configData.executor.memory),
              instances: this.extractNumber(configData.executor.instances),
              maxInstances: this.extractNumber(configData.executor.maxInstances)
            }
          ]
        }
        confData = sparkConfig
      }
      switch (deploymentType) {
        case "spark":
          configuration["driver"].core = +confData["driver"][0].core;
          configuration["driver"].corelimit =
            confData["driver"][0].corelimit + "m";
          configuration["driver"].memory = confData["driver"][0].memory + "m";
          configuration["executor"].core = +confData["executor"][0].core;
          configuration["executor"].instances =
            +confData["executor"][0].instances;
          configuration["executor"].memory =
            confData["executor"][0].memory + "m";
          configuration["executor"].maxInstances =
            +confData["executor"][0].maxInstances;
          break;
        case "nonspark":
          if (
            confData["request"][0].memory > confData["limit"][0].memory ||
            confData["request"][0].cpu > confData["limit"][0].cpu
          ) {
            this._snackbarService.open("Request value out of range.", "", {
              type: "error",
            });
            return false;
          }
          configuration["request"].memory =
            confData["request"][0].memory + "Mi";
          configuration["request"].cpu = confData["request"][0].cpu + "m";
          configuration["request"].instances =
            +confData["request"][0].instances;
          configuration["limit"].memory = confData["limit"][0].memory + "Mi";
          configuration["limit"].cpu = confData["limit"][0].cpu + "m";
          configuration["limit"].maxInstances =
            +confData["limit"][0].maxInstances;
          break;
      }
      componentConfig["configuration"].confDetails[
        this.pipelineInfo.resourceLimit
      ][invocationMethodType][deploymentType] = configuration;
      if (configurationComponent.nodePool) {
        componentConfig['executionDetails'] = {
          nodepool: { "nodepool": configurationComponent.nodePool }
        };
      } else {
        componentConfig['executionDetails'] = null
      }
      this._componentConfigurationService
        .updateComponentConfig(componentConfig)
        .subscribe(
          (result) => {
            this.loader.saveConfig = false;
            if (result && result.data) {
              this.isInfoChanged.emit(true);
              const componentConfiguration = {
                instanceId: componentConfig.componentInstId,
                deploymentType: componentConfig.deploymentType,
                configuration
              }
              this._componentConfigurationService.updateComponentConfigByInstanceId(componentConfiguration);
              this._snackbarService.open(result.message, "", { type: "success" });
              for (let i = 0; i < this.configurationComponents.length; i++) {
                if (
                  this.configurationComponents[i].component.instanceId ===
                  instanceId
                ) {
                  this.configurationComponents[i].component.isChanged = false;
                  break;
                }
              }
            }
          },
          (error) => {
            this.loader.saveConfig = false;
          }
        );
    }
  }

  changeIntelligent(ev, instanceId) {
    for (let i = 0; i < this.basicInfoComponentsForm.length; i++) {
      if (instanceId === this.basicInfoComponentsForm[i].component.instanceId) {
        for (let j = 0; j < this.basicInfoComponentsForm.length; j++) {
          if (this.basicInfoComponentsForm[j].component.instanceId === instanceId) {
            this.basicInfoComponentsForm[j].component.isChanged = true;
            this.basicInfoComponentsForm[j].form.value.isDynamicAllocationEnabled = ev.checked
          }
        }
      }
    }
  }

  getValidConfigFormData(event, instanceId) {
    // Event contains the config JSON.
    for (let i = 0; i < this.configurationComponents.length; i++) {
      if (this.configurationComponents[i].component.instanceId === instanceId) {
        this.configurationComponents[i].component.isValid = event.isValid;
        if (event.isValid) {
          this.configurationComponents[i].configData = event.data;
        }
        break;
      }
    }
  }

  saveBasicPipeline() {
    let isComponentChangedFlag = false;

    this.pipelineInfo.pipeline.components =
      this.pipelineInfo.pipeline.components.map((component) => {
        const basicInfoForm = this.basicInfoComponentsForm.filter(
          (componentForm) =>
            componentForm.component.instanceId === component.componentInstanceId
        )[0];
        if (basicInfoForm && basicInfoForm.component.isChanged) {
          isComponentChangedFlag = true;
          const data = basicInfoForm.form.value;
          let componentUpdate = {
            ...component,
            ...data,
            invocationMethodType: data.pipelineType,
            onFailure: data.failoverEvent,
          };
          delete componentUpdate.pipelineType;
          delete componentUpdate.failoverEvent;
          return componentUpdate;
        } else {
          return component;
        }
      });

    if (isComponentChangedFlag) {
      const body: IPipeline = {
        pipelineId: this.pipelineInfo.id,
        pipelineDefinition: {
          name: this.pipelineInfo.name,
          desc: this.pipelineInfo.pipeline.pipelineDefinition.desc,
        },
        enableLogs: this.pipelineInfo.pipeline.enableLogs,
        logDestinationType: this.pipelineInfo.pipeline.logDestinationType,
        logType: this.pipelineInfo.pipeline.logType,
        resourceLimit: this.pipelineInfo.resourceLimit || "medium",
        components: this.pipelineInfo.pipeline.components || [],
        createdFrom: 1,
        spaceKey: sessionStorage.getItem('bvz_spacekey'),
        isBatchPipeline: this.pipelineInfo.isBatchPipeline || false,
        scheduleAsBatch: this.pipelineInfo.isBatchPipeline ? {} : null
      };

      const currentPipeline = JSON.parse(
        this.currentWorkflow["currentPipeline"]
      );
      const updatedCurrentPipeline = {
        ...currentPipeline,
        ...body,
      };
      const comPipeline = JSON.parse(
        this._base64Service.decode(this.currentWorkflow["com.pipeline"])
      );
      const updatedComPipeline = [];
      for (let element of comPipeline) {
        const component = this.pipelineInfo.pipeline.components.filter(
          (component) => component.UiId === element["id"]
        )[0];
        element["data"]["data"] = {
          ...element["data"]["data"],
          ...component,
        };
        updatedComPipeline.push(element);
      }

      this.loader.saveBasicInfo = true;

      forkJoin({
        savePipeline: this._pipelineService.updatePipeline(body),
        saveWorkflow: this._workflowService.updateWorkflow({
          pipelineId: this.pipelineInfo.id,
          workFlowJson: {
            currentPipeline: JSON.stringify(updatedCurrentPipeline),
            "com.pipeline": this._base64Service.encode(
              JSON.stringify(updatedComPipeline)
            ),
            "ui.event": this.currentWorkflow["ui.event"],
            "ui.flowchart": this.currentWorkflow["ui.flowchart"],
          },
          spaceKey: sessionStorage.getItem('bvz_spacekey')
        }),
      }).subscribe(({ savePipeline, saveWorkflow }) => {
        this.loader.saveBasicInfo = false;
        if (savePipeline.success && saveWorkflow.success) {
          this.isInfoChanged.emit(true);
          this._editorService.setPipelineComponentsFromData(
            this._base64Service.encode(JSON.stringify(updatedComPipeline))
          );
          for (let i = 0; i < this.basicInfoComponentsForm.length; i++) {
            this.basicInfoComponentsForm[i].component.isChanged = false;
          }
          this._snackbarService.open("Component Info saved successfully", "", {
            type: "success",
          });
        } else {
          this._snackbarService.open(
            savePipeline.message ||
            saveWorkflow.message ||
            "Something went wrong while saving pipeline",
            "Please try again",
            { type: "error" }
          );
        }
      });
    }
  }

  applySearch(event) {
    this.searchValue = event;
    this.searchComponentInput();
  }

  searchComponentInput() {
    if (this.currentTabIndex === 0) {
      const searchBasicComponent = this.basicInfoComponentsForm.filter(
        (component) =>
          component.component.name
            .toLowerCase()
            .includes(this.searchValue.toLowerCase())
      );
      this.searchBasicComponentCount = searchBasicComponent.filter(
        (component) =>
          this.filter !== ""
            ? this.filter === "isChanged"
              ? component.component.isChanged
              : component.form.get("deploymentType").value === this.filter
            : true
      ).length;
    } else if (this.currentTabIndex === 1) {
      const searchConfigComponentCount = this.configurationComponents.filter(
        (component) =>
          component.component.name
            .toLowerCase()
            .includes(this.searchValue.toLowerCase())
      );
      this.searchConfigComponentCount = searchConfigComponentCount.filter(
        (component) =>
          this.filter !== ""
            ? this.filter === "isChanged"
              ? component.component.isChanged
              : component.component.deploymentType === this.filter
            : true
      ).length;
    }
  }

  clearSearchValue() {
    this.filter = "";
    this.searchValue = "";
    this.searchBasicComponentCount = this.basicInfoComponents.length;
    this.searchConfigComponentCount = this.configurationComponents.length;
  }

  onTabChanged(event) {
    this.currentTabIndex = this.configureOptions.findIndex(option => option === event);
    this.searchComponentInput();
  }

  tabGroupChange(event) {
    this.currentTabIndex = event;
    this.searchComponentInput();
  }

  stopPropogation(event) {
    event.stopPropagation();
  }

  toggleExpandAll() {
    this.expandAll = !this.expandAll;
  }

  // Navigation Generic Function
  navigate(type: string = ""): void {
    let path: string = "";
    let requireID: boolean = true;
    switch (type) {
      case "edit": {
        path = "/editor";
        break;
      }
      case "test": {
        path = "/testing";
        break;
      }
      case "failure": {
        path = "/failure";
        break;
      }
    }
    if (requireID) {
      path += `?id=${this.pipelineInfo.id}`;
    }
    this.router.navigateByUrl(path);
  }
}
