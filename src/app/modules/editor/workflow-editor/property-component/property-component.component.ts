import { Component, ChangeDetectorRef, OnInit, Input, Output, EventEmitter, OnChanges, ViewChild, ElementRef, HostListener } from '@angular/core';
import { MatOptionSelectionChange } from '@angular/material/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { IPropertyFormData } from '../model/property.model';
import { IPropertyAdvancedFormData } from '../model/property.model';
import { HelperService } from '../../../../core/helper/helper.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { DynamicFormService } from '../dynamic-form/dynamic-form.service';
import { EditorService } from '../editor.service';
import { MetaFormService } from '../meta-generator/meta-form.service';
import { ConfirmDialogComponent } from '../modal-dialog/confirm-dialog/confirm-dialog.component';
import { DynamicFormComponent } from '../dynamic-form/dynamic-form.component';
import { ConfigurationFormComponent } from '../configuration-form/configuration-form.component';
import { Store } from '@ngrx/store';
import { EventState } from '../../model/event-state';
import { EventComponentComponent } from '../event-component/event-component.component';
import * as eventsActions from '../../actions/event';
import { AppDialogComponent } from '../../../settings/modal-dialog/dialog';
import { EventPreviewComponent } from '../event-preview/event-preview.component';
import { PodLogsComponent } from '../pod-logs/pod-logs.component';
import * as _ from 'lodash';
import { MatDialog } from '@angular/material/dialog';
import { MatTabChangeEvent } from '@angular/material/tabs';
import dbsyncControls from './dbsync.json';
import { DBSyncService } from '../../../../modules/service/dbsync.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ComponentConfigurationService } from '../../../../modules/service/component-configuration.service';
import { EventService } from '../../../../modules/service/event.service';
import { EventMetadataComponent } from '../event-metadata/event-metadata.component';
import { Base64Service } from '../../../../shared/service/base64.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { ExternalService } from '../../../../core/services/external.service';
import { CronOptions } from 'cron-editor';
import { TimezoneData } from '../../../../shared/Json/timezone';
import { MatSelectChange } from '@angular/material/select';
declare let $;

@Component({
  selector: 'app-property-component',
  templateUrl: './property-component.component.html',
  styleUrls: ['./property-component.component.css']
})

export class PropertyComponentComponent implements OnInit, OnChanges {
  private dynamicFormData: any = {};
  private advancedFormData: any = {};
  private configFormData: any = {};
  basicInfoForm: UntypedFormGroup;
  kafkaEventForm: FormGroup;
  eventActivate: boolean = false;
  isBasicFormValid: boolean = false;
  isAdvancedFormValid: boolean = true;
  isValidDBSyncForm: boolean = true;
  isScriptValid: boolean = true;
  isDynamicFormValid: boolean = false;
  isConfigurationFormValid: boolean = false;
  loadSpinnerValidation: boolean = false;
  isValidation: boolean = true;
  isValidationSuccess: boolean = true;
  intelligentMsg: boolean = false;
  confChanged: boolean = false;
  saveAdvancedData: boolean = false;
  controls: any = [];
  offsetData: any[] = [];
  timeStampValue: any[] = []
  advancedControls: any = [];
  isLink: boolean = false;
  isDBSync: boolean = false;
  isEvent: boolean = false;
  maxlength: number = 7;
  minValue: number = 1;
  maxValue: number = 1000000;
  cronExpDiv: boolean = false;
  isEditName: boolean = false;
  selTab: number = 0;
  nameMarginLeft: string = '0px'
  componentName: string = '';
  operatorColor: any = {};
  pipelineTypeOptions: any = [];
  noScheduler: boolean = true;
  showDeleteLinkButton: boolean = true;
  failoverOptions: any = [];
  failoverList: string;
  allFailovers: any = [];
  eventData: any;
  pipelineResourceLimit: any;
  isActive: boolean = false;
  enableLoader: boolean = false;
  sandBoxDuplicateName: boolean = true;
  displayedColumns: string[] = ['partition', 'partitionSize', 'startOffsets', 'endOffsets', 'totalRecords'];
  dbSyncProperties: Array<Object> = [];

  component = null;

  public cronExp = '* * * * *';
  public cronConfig = {
    multiple: true,
    quartz: false,
    bootstrap: false
  };
  allComponentNames: any[] = []
  nodePools: any[] = [];
  nodePoolData: any = null
  nodePoolDynamicValue: string = ''
  cronExpression1: string = '0 0/0 * 1/1 * ? *'
  timeZoneOffset: string = '';
  timeZoneSparkandPysparkValues: any[] = []
  timeZoneCurrentValue: string = '';
  filterdSparkandPysparkTimeZone: string[] = [];
  hidingDockerComp: boolean = false
  hideComponents: any[] = [
    'comp_16188590124008978',
    'comp_15837406714346200',
    'comp_15317536254503819',
    'comp_16266709797858383',
    'comp_15429708103189102',
    'comp_15623306287126431',
    'comp_15607616233097688',
    'comp_15458157747552150',
    'comp_15357252306661056',
    'comp_15472114211486644',
    'comp_16110864826607933',
    'comp_16577009148928117',
    'comp_15319949855262299',
    'comp_16221054938327658',
    'comp_16497625128304504',
    'comp_15106536254503819'
  ]
  @Input('component') selectedComponent: any;
  @Input('size') screenSize: any;
  @Input('pipelineInfo') pipelineInfo: any;
  @Output('onComponentNameChange') onComponentNameChange: EventEmitter<any> = new EventEmitter<any>();
  @Output('onSave') saveFormData: EventEmitter<any> = new EventEmitter<any>();
  @Output('onConfChange') savePipelineData: EventEmitter<any> = new EventEmitter<any>();
  @Output('componentActionChange') savePipeline: EventEmitter<any> = new EventEmitter<any>();
  @Output('onFlowChartChange') changeInOuts: EventEmitter<any> = new EventEmitter<any>();
  @Output('onOperatorInvocationChange') changeFlowchartOperatorColor: EventEmitter<any> = new EventEmitter<any>();
  @Output('onFlowChartInputChange') changeInputs: EventEmitter<any> = new EventEmitter<any>();
  @Output('onFlowChartLinkDelete') deleteLinkWithIndex: EventEmitter<any> = new EventEmitter<any>();
  @Output('onDelete') removeComponent: EventEmitter<any> = new EventEmitter<any>();
  @Output() splitScreenChange = new EventEmitter();
  @ViewChild(DynamicFormComponent, { static: false }) dynamicFormComponent: DynamicFormComponent;
  @ViewChild(ConfigurationFormComponent, { static: false }) configurationFormComponent: ConfigurationFormComponent;
  @ViewChild(EventComponentComponent, { static: false }) eventComponentComponent: EventComponentComponent;
  @ViewChild(EventPreviewComponent, { static: false }) eventPreviewComponent: EventPreviewComponent;
  @ViewChild(EventMetadataComponent, { static: false }) eventMetadataComponent: EventMetadataComponent;
  @ViewChild(PodLogsComponent, { static: false }) podLogsComponent: PodLogsComponent;
  @ViewChild('failerSearchInput') failerSearchInput: ElementRef

  constructor(
    private fb: UntypedFormBuilder,
    public dialog: MatDialog,
    private helperService: HelperService,
    private snackBarService: SnackBarService,
    private snackBar: MatSnackBar,
    private dynamicFormService: DynamicFormService,
    private editorService: EditorService,
    private metaFormService: MetaFormService,
    private cdr: ChangeDetectorRef,
    private dbsyncService: DBSyncService,
    private store: Store<EventState>,
    private base64Service: Base64Service,
    private _componentConfigurationService: ComponentConfigurationService,
    private _eventService: EventService,
    private TranslatePipeService: TranslatePipeService,
    private ExternalService: ExternalService
  ) {
    this.initializeForm();
    this.createkafkaEventForm();
    this.ExternalService.getNodePool().subscribe(res => {
      if (res) {
        this.nodePools = res
      }
    })
    this.timeZoneSparkandPysparkValues = TimezoneData
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues
  }
  public cronOptions1: CronOptions = {
    formInputClass: 'form-control cron-editor-input',
    formSelectClass: 'form-control cron-editor-select',
    formRadioClass: 'cron-editor-radio',
    formCheckboxClass: 'cron-editor-checkbox',

    defaultTime: "00:00:00",

    hideMinutesTab: false,
    hideHourlyTab: false,
    hideDailyTab: false,
    hideWeeklyTab: false,
    hideMonthlyTab: false,
    hideYearlyTab: false,
    hideAdvancedTab: true,
    use24HourTime: true,
    hideSeconds: false,
    removeSeconds: false,
    removeYears: false
  }

  ngOnChanges(changes) {
    if (!changes.selectedComponent) {
      return false;
    }
    this.hidingDockerComp = this.hideingScala()
    this.cronExpression1 = ''
    this.pipelineResourceLimit = this.pipelineInfo.resourceLimit;
    this.componentName = (this.selectedComponent && this.selectedComponent.title) ? this.selectedComponent.title : '';
    this.getFailoverOptions();
    if (this.selectedComponent.data.type.componentId === 'comp_15106536254503819') {
      this.noScheduler = false;
    } else {
      this.noScheduler = true;
    }
    this.controls = [];
    this.advancedControls = [];
    this.isScriptValid = true;
    this.basicInfoForm.get('pipelineType').setValue('');
    this.basicInfoForm.get('pipelineTypeValue').setValue('');
    this.basicInfoForm.get('failoverEvent').setValue('');
    const component = changes.selectedComponent.currentValue;
    this.isLink = (component && component.data.type.hasOwnProperty('isLink')) ? true : false;
    this.isEvent = (component && component.data.type.hasOwnProperty('eventName')) ? true : false;
    this.isValidation = (component && component.data.type.hasOwnProperty('componentId')
      && this.componentValidationActive(component.data.type.componentId)) ? true : false;
    this.isDBSync = (component && component.data.type.hasOwnProperty('dbSyncMetadata') && Object.keys(component.data.type.dbSyncMetadata).length > 0) ? true : false;
    this.showDeleteLinkButton = true;
    if (this.isLink) {
      const $flowchart = $('#dp_flowchart');
      const flowchartData = $flowchart.flowchart('getData');
      this.showDeleteLinkButton = flowchartData.operators[component.data.type.data.fromOperator].type.isShared ? false : true;
    }
    if (this.isEvent) {
      setTimeout(() => {
        this.selTab = 0;
      }, 500);
      this.eventData = {
        'pipelineInfo': { pipelineId: this.pipelineInfo.pipelineId },
        'eventInfo': component.data.type,
        'pipelineName': this.pipelineInfo.pipelineDefinition.name || '',
        'pipelineId': this.pipelineInfo.pipelineId
      };
    }
    if (component && component.data.type.componentUIMetaData && component.data.type.componentUIMetaData.hasOwnProperty('properties')) {
      setTimeout(() => {
        this.selTab = 0;
      }, 500);
      let properties = component.data.type.componentUIMetaData.properties;
      this.basicInfoForm.controls['deploymentType'].setValue(component.data.type.deploymentType);
      this.basicInfoForm.controls['containerImageVersion'].setValue(component.data.type.version);
      this.basicInfoForm.controls['pipelineType'].setValue(component.data.type.invocationMethodType);
      this.basicInfoForm.controls['pipelineTypeValue'].setValue(component.data.type.invocationMethodType);
      this.basicInfoForm.controls['isDynamicAllocationEnabled'].setValue(component.data.type.isDynamicAllocationEnabled ? component.data.type.isDynamicAllocationEnabled : false);
      this.basicInfoForm.controls['partitioningFactor'].setValue(component.data.type.partitioningFactor ? component.data.type.partitioningFactor : 1);
      this.basicInfoForm.controls['batchWindow'].setValue(!!component.data.type.batchWindow ? component.data.type.batchWindow : '');
      this.basicInfoForm.controls['gracePeriod'].setValue(!!component.data.type.gracePeriod ? component.data.type.gracePeriod : '60');
      this.basicInfoForm.controls['componentDesc'].setValue(component.data.type.componentDesc ? component.data.type.componentDesc : '');
      if (component.data.type.isComponentScheduled) {
        this.cronExpression1 = component.data.type.scheduleTime ? component.data.type.scheduleTime : '0 0/0 * 1/1 * ? *'
        this.basicInfoForm.addControl('triggerCron', new FormControl(component.data.type?.scheduleTime ? component.data.type.scheduleTime : ''))
        this.basicInfoForm.addControl('timeZoneString', new FormControl(component.data.type?.timeZoneString ? component.data.type.timeZoneString : ''))
        this.basicInfoForm.addControl('timeZone', new FormControl(component.data.type?.timeZone ? component.data.type.timeZone : ''))
      }
      const comp = this.pipelineInfo.components.find(c => c.UiId === component.data.type.UiId)
      this.isActive = comp && comp?.action === 'start' ? true : false;
      this.pipelineTypeOptions = component.data.type.componentUIMetaData.invocationTypes || [{
        "key": "realtime",
        "label": "Real-Time"
      }, {
        "key": "batch",
        "label": "Batch"
      }];
      const response = this.editorService.getComponentDataById(component.id);
      this.component = null;
      if (response && response.hasOwnProperty('data')) {
        this.component = response['data']['data']['data'];
        this.component = {
          ...this.component,
          icon: this.selectedComponent.data.type.componentUIMetaData.icon
        }

        this._componentConfigurationService.getComponentConfig(this.selectedComponent.id).subscribe(result => {
          if (result.success) {
            if (result?.data?.executionDetails?.nodepool) {
              const dynamicKey = result?.data?.executionDetails?.nodepool ? Object?.keys(result?.data?.executionDetails?.nodepool)[0] : undefined
              this.nodePoolDynamicValue = result?.data?.executionDetails?.nodepool[dynamicKey]
              this.basicInfoForm.controls['nodepoolValue'].setValue(this.nodePoolDynamicValue);
            }
            this.component = {
              ...this.component,
              configuration: {
                type: result.data.configurationType,
                config: result.data.configuration.confDetails[result.data.configurationType][this.component.invocationMethodType][this.component.deploymentType === 'spark' ? 'spark' : 'nonspark']
              }
            }
            this.rebindBasicInfo(response['data']['data']['data']);
          }
        });
        // this.rebindBasicInfo(response['data']['data']['data']);
      }
      const componentInstId = this.selectedComponent.data.type.componentInstanceId
      let inEventValue = this.pipelineInfo.components.find(res => res.componentInstanceId === componentInstId)?.inEvent ?? ''
      if (inEventValue) {
        this.offsetData = []
        this.editorService.getTimestampValues(this.pipelineInfo.pipelineId, inEventValue).subscribe((result) => {
          const matchedData = result.data.filter(x => x.componentInstId === componentInstId);
          if (matchedData.length > 0) {
            this.offsetData = matchedData;
            this.basicInfoForm.patchValue({ offsetValue: matchedData[0].lastUpdatedOn });
          } else {
            this.offsetData = [...result.data];
          }
        })
      } else {
        this.offsetData = []
        this.basicInfoForm.patchValue({ offsetValue: "" })
      }

      if (response.success) {
        const result = this.metaFormService.generate(component.data.type.componentId, properties, response['data']);
        // if (this.selectedComponent.data.type.componentId === 'comp_15464936690991417' || this.selectedComponent.data.type.componentId === 'comp_17223247132412538') {
        //   let data = {
        //     pipelineId: this.pipelineInfo.pipelineId,
        //     componentInstanceId: component.data.type.componentInstanceId,
        //     script: result.data[result.data.findIndex(k => k.key === 'script')]?.value
        //   };
        //   this.editorService.validateScript(data).subscribe(result => {
        //     if (result && result.data) {
        //       if (JSON.parse(result.data).success === 'True') {
        //         this.isScriptValid = true;
        //       } else {
        //          this.isScriptValid = false;
        //       }
        //     }
        //   });
        // }
        const pIndex = result['data'].findIndex(p => p.key === 'outputsConfiguration' || p.key === 'conditionOutevent' || p.key === 'reportOutEvent');
        if (pIndex !== -1) {
          if (result.success && (component.data.type.componentId === 'comp_15429708103189102' ||
            component.data.type.componentId === 'comp_17361568916223939' ||
            component.data.type.componentId === 'comp_15456250333401748' ||
            component.data.type.componentId === 'comp_15596271157114932')) {
            const outArray = [];
            const $flowchart = $('#dp_flowchart');
            const flowchartData = $flowchart.flowchart('getData');
            component.misc.outputComponents.forEach(out => {
              for (const [k2, v2] of Object.entries(flowchartData['links'])) {
                if (v2['fromOperator'] === component.id) {
                  const eventNode = v2['toOperator'];
                  if (eventNode === out.key) {
                    const eventObject = flowchartData['operators'][eventNode];
                    if (eventObject) {
                      outArray.push({ key: eventObject.type.eventName, value: eventObject.type.displayName });
                    }
                  }
                }
              }
            });
            while (outArray.length > result['data'][pIndex].properties.length) {
              let tempProp0 = Object.assign({}, result['data'][pIndex].properties[0][0]);
              let tempProp1 = Object.assign({}, result['data'][pIndex].properties[0][1]);
              tempProp1.value = outArray[result['data'][pIndex].properties.length].key;
              tempProp0.value = '';
              result['data'][pIndex].properties.push([tempProp0, tempProp1]);
            }
            while (result['data'][pIndex].properties.length > outArray.length) {
              result['data'][pIndex].properties.splice(result['data'][pIndex].properties.length - 1, 1);
            }
            result['data'][pIndex].properties.forEach(p => p[p.findIndex(pkey => pkey.key === 'outEvent')].options = outArray);
            result['data'][result['data'].findIndex(p => p.key === 'outputs')].value = outArray.length.toString();
            properties = result['data'];
          }
        }
        if (result.data.find(ctrl => ctrl.isTempControl !== undefined)) {
          properties = result['data'];
          properties.forEach(p => {
            if (p.label === undefined) {
              p.label = p.hasOwnProperty('isTempControl') ? 'isTempControl' :
                (p.hasOwnProperty('isTempControl1') ? 'isTempControl1' : 'isTempControl2');
            }
          });
          properties = _.uniqBy(properties, 'label');
        }
      } else if (component.data.type.componentId === 'comp_15329651466817038') {
        const index = properties.findIndex((prop) => prop.key === 'queryType');
        if (properties[index].value) {
          const optionIndex = properties[index].options.findIndex(o => o.key === properties[index].value);
          if (properties[index].options[optionIndex] && properties[index].options[optionIndex].hasOwnProperty('controlSet')) {
            let newControlSet = [];
            newControlSet = properties[index].options[optionIndex]['controlSet'];
            properties.splice(index, 0, ...newControlSet);
          }
        }
      }
      else if (component.data.type.componentId === 'comp_15317537306302889') {
        const index = properties.findIndex((prop) => prop.key === 'snsTrigger');
        const optionIndex = properties[index].options.findIndex(o => o.key === false);
        let newControlSet = properties[index].options[optionIndex]['controlSet'];
        newControlSet.forEach(item => {
          if (item) {
            const idx = properties.findIndex(p => p.key === item.key)
            idx > -1 ? properties.splice(idx, 1) : properties;
          }
        })
        properties.splice(index, 0, ...newControlSet);
        if (this.dynamicFormData.snsTrigger === true && newControlSet && newControlSet.length) {
          for (let i = properties.length - 1; i >= 0; i--) {
            const item = properties[i];
            const idx = newControlSet.findIndex(p => p.key === item.key);
            if (idx > -1) {
              properties.splice(i, 1);
            }
          }
        }
      }
      properties.forEach(ctrl => {
        if (ctrl.isOptionsFromPreviousComponent) {
          ctrl.options = changes.selectedComponent.currentValue.misc['inputComponents'] || [];
        }
      });

      /** Pass properties to the dynamic form services */
      if (component.data.type.componentId === 'comp_15429708103189102' ||
        component.data.type.componentId === 'comp_15456250333401748' ||
        component.data.type.componentId === 'comp_17361568916223939' ||
        component.data.type.componentId === 'comp_15596271157114932') { // && !setPropertyFlag
        if (sessionStorage[component['id'] + '_controls']) {
          properties = JSON.parse(sessionStorage[component['id'] + '_controls']);
        }
        if (sessionStorage[component['id'] + '_basicInfo']) {
          const tempData = JSON.parse(sessionStorage[component['id'] + '_basicInfo']);
          const basicData = {
            invocationMethodType: tempData.pipelineType === "scheduled" ? 'batch' : tempData.pipelineType,
            failoverEvent: tempData.failoverEvent,
            batchWindow: tempData.batchWindow,
            gracePeriod: tempData.gracePeriod,
            isDynamicAllocationEnabled: tempData.isDynamicAllocationEnabled ? tempData.isDynamicAllocationEnabled : false,
            partitioningFactor: tempData.partitioningFactor,
            containerImageVersion: tempData.containerImageVersion,
            deploymentType: tempData.deploymentType,
            preConditionCheck: tempData.preConditionCheck ? tempData.preConditionCheck : false,
            isScheduled: tempData.isSchedule ? tempData.isSchedule : false,
            cronExpression: tempData.cronExpression ? tempData.cronExpression : ''
          };
          this.rebindBasicInfo(basicData);
        }
        if (sessionStorage[component['id'] + '_data']) {
          let res = { data: { data: { data: { componentMetaData: {} } } } };
          const outNames = JSON.parse(sessionStorage[component['id'] + '_data']);
          let outputsConfName: string;
          if (outNames.conditionOutevent) {
            outputsConfName = 'conditionOutevent';
          } else if (outNames.reportOutEvent) {
            outputsConfName = 'reportOutEvent';
          } else {
            outputsConfName = 'outputsConfiguration';
          }
          if ((outNames[outputsConfName].length > 1 || outNames[outputsConfName][0]['outEvent'] !== '')
            && (outNames[outputsConfName].length === parseInt(outNames['outputs']))) {
            res.data.data.data.componentMetaData = outNames;
          } else {
            const outArray = [];
            const outNames_temp = outNames[outputsConfName];
            outNames[outputsConfName] = [];
            const $flowchart = $('#dp_flowchart');
            const flowchartData = $flowchart.flowchart('getData');
            component.misc.outputComponents.forEach(out => {
              for (const [k2, v2] of Object.entries(flowchartData['links'])) {
                if (v2['fromOperator'] === component.id) {
                  const eventNode = v2['toOperator'];
                  if (eventNode === out.key) {
                    const eventObject = flowchartData['operators'][eventNode];
                    if (eventObject) {
                      outArray.push({ key: eventObject.type.eventName, value: eventObject.type.displayName });
                      if (outputsConfName === 'conditionOutevent') {
                        outNames[outputsConfName].push({
                          outEvent: eventObject.type.eventName,
                          conditions: []
                        });
                      } else if (outputsConfName === 'reportOutEvent') {
                        outNames[outputsConfName].push({
                          outEvent: eventObject.type.eventName,
                          reportType: ''
                        });
                      } else {
                        outNames[outputsConfName].push({
                          outEvent: eventObject.type.eventName,
                          condition: ''
                        });
                      }
                    }
                  }
                }
              }
            });
            if (outNames[outputsConfName].length === 0) {
              outNames[outputsConfName] = outNames_temp;
            } else {
              outNames[outputsConfName].forEach(oc => {
                const ind = outNames_temp.findIndex(ot => ot.outEvent === oc.outEvent);
                if (ind !== -1) {
                  if (outputsConfName === 'conditionOutevent') {
                    oc.conditions = outNames_temp[ind].conditions;
                  } else if (outputsConfName === 'reportOutEvent') {
                    oc.reportType = outNames_temp[ind].reportType;
                  } else {
                    oc.condition = outNames_temp[ind].condition;
                  }
                }
              });
            }
            res.data.data.data.componentMetaData = outNames;
            const pIndex = properties.findIndex(p => p.key === outputsConfName);
            properties[pIndex].properties.forEach(p => p[p.findIndex(pkey => pkey.key === 'outEvent')].options = outArray);
          }
          const result = this.metaFormService.generate(component.data.type.componentId, properties, res['data']);
          if (result.success) {
            properties = result['data'];
          }
        }
      }
      this.controls = this.dynamicFormService.getControls(properties);
      //code for showing query editor button
      if (this.controls.findIndex(ctrl => ctrl.key === 'query' || ctrl.key === 'script') !== -1) {
        let queryCtrlIndex = this.controls.findIndex(ctrl => ctrl.key === 'query' || ctrl.key === 'script');
        switch (this.selectedComponent.data.type.componentId) {
          case 'comp_15478186197712307':
            this.controls[queryCtrlIndex].showQueryEditor = true;
            this.controls[queryCtrlIndex].queryType = 'Python';
            break;
          case 'comp_15329651466817038':
            this.controls[queryCtrlIndex].showQueryEditor = true;
            this.controls[queryCtrlIndex].queryType = 'SQL';
            break;
          case 'comp_15317537306300903':
            this.controls[queryCtrlIndex].showQueryEditor = true;
            this.controls[queryCtrlIndex].queryType = 'SQL';
            break;
          case 'comp_16189203547484122':
            this.controls[queryCtrlIndex].showQueryEditor = true;
            this.controls[queryCtrlIndex].queryType = 'MongoDB';
            break;
          case 'comp_15464936690991417' || 'comp_17223247132412538':
            this.controls[queryCtrlIndex].showQueryEditor = true;
            this.controls[queryCtrlIndex].showPullScript = true;
            this.controls[queryCtrlIndex].showValidateButton = true;
            this.controls[queryCtrlIndex].scriptValid = false;
            this.controls[queryCtrlIndex].showPushScript = true;
            this.controls[queryCtrlIndex].queryType = 'Python';
            break;
          default: break;
        }
      }
      if (this.selectedComponent.data.type.componentId === 'comp_16577009148928117' ||
        this.selectedComponent.data.type.componentId === 'comp_16497625128304504') {
        const idx = this.controls.findIndex(ctrl => ctrl.key === 'producerSchema' || ctrl.key === 'schema')
        if (idx > -1) {
          this.controls[idx].showRegisterSchemaButton = true;
        }
      }
    }
    if (component && component.data.type.componentUIMetaData && component.data.type.componentUIMetaData.hasOwnProperty('advancedProperties')) {
      let advProperties = component.data.type.componentUIMetaData.advancedProperties;
      this.isAdvancedFormValid = false;
      const inputs = Object.keys(component.data.properties.inputs).length;
      const outputs = Object.keys(component.data.properties.outputs).length;
      const inIDX = component.data.type.componentUIMetaData.advancedProperties.findIndex(idx => idx.key === "inputsConfiguration");
      const tempInProperty = component.data.type.componentUIMetaData.advancedProperties[inIDX].properties[0];
      let disableTrueForAllControls = false;
      component.data.type.componentUIMetaData.advancedProperties[inIDX].properties = [];
      let count = 0;
      while (count < inputs) {
        component.data.type.componentUIMetaData.advancedProperties[inIDX].properties.push(tempInProperty);
        count++;
      }
      if (component.misc.inputComponents.length > 0) {
        let prop = Object.assign([], component.data.type.componentUIMetaData.advancedProperties[inIDX].properties);
        let testArr = [];
        const response = this.editorService.getComponentDataById(component.id);
        let inputsConfiguration = [];
        if (response.success) {
          inputsConfiguration = response['data']['data']['data']['componentMetaData']['multiInOut'];
          const multiInOutFlag = component.data.type.componentUIMetaData.advancedProperties.findIndex(idx => idx.key === "hasMultiInOut");
          const multiInOutVal = response['data']['data']['data']['componentMetaData']['hasMultiInOut'];
          component.data.type.componentUIMetaData.advancedProperties[multiInOutFlag].value = multiInOutVal ? multiInOutVal : false;
          if (!multiInOutVal) {
            disableTrueForAllControls = true;
          }
        }
        const $flowchart = $('#dp_flowchart');
        const flowchartData = $flowchart.flowchart('getData');
        for (let a = 0; a < prop.length; a++) {
          const newProp = Object.assign({}, prop[a][0]);
          for (const [k2, v2] of Object.entries(flowchartData['links'])) {
            if (v2['toOperator'] === component.id) {
              const eventNode = v2['fromOperator'];
              if (eventNode === component.misc.inputComponents[a].key) {
                const eventObject = flowchartData['operators'][eventNode];
                if (eventObject) {
                  newProp.value = eventObject.type.eventName;
                  newProp.options = [{ key: eventObject.type.eventName, value: eventObject.type.displayName }];
                }
              }
            }
          }
          if (inputsConfiguration && inputsConfiguration.length > 0) {
            var idx = inputsConfiguration.findIndex(ic => ic.inEvent === newProp.value);
            const newProp1 = Object.assign({}, prop[a][1]);
            if (idx !== -1) {
              newProp1.value = inputsConfiguration[idx].tableName;
            }
            testArr.push([newProp, newProp1]);
          } else {
            testArr.push([newProp, prop[a][1]]);
          }
        }
        component.data.type.componentUIMetaData.advancedProperties[inIDX].properties = testArr;
        if (disableTrueForAllControls) {
          component.data.type.componentUIMetaData.advancedProperties[inIDX].disabled = disableTrueForAllControls;
        }
      }
      const outIDX = component.data.type.componentUIMetaData.advancedProperties.findIndex(idx => idx.key === "outputsConfiguration");
      if (outIDX != -1) {
        const tempOutProperty = component.data.type.componentUIMetaData.advancedProperties[outIDX].properties[0];
        component.data.type.componentUIMetaData.advancedProperties[outIDX].properties = [];
        count = 0;
        while (count < outputs) {
          component.data.type.componentUIMetaData.advancedProperties[outIDX].properties.push(tempOutProperty);
          count++;
        }
        if (component.misc.outputComponents) {
          const outValues = [];
          component.misc.outputComponents.forEach(p => { outValues.push(p.value) });
          outValues.forEach(val => {
            component.data.type.componentUIMetaData.advancedProperties[outIDX].properties.forEach(prp => {
              prp[0].options.push({
                key: val,
                value: val
              });
            });
          });
        }
      }
      const inVal = component.data.type.componentUIMetaData.advancedProperties.findIndex(idx => idx.key === "inputs");
      component.data.type.componentUIMetaData.advancedProperties[inVal].value = inputs.toString();
      if (disableTrueForAllControls) {
        component.data.type.componentUIMetaData.advancedProperties[inVal].disabled = disableTrueForAllControls;
      }
      const outVal = component.data.type.componentUIMetaData.advancedProperties.findIndex(idx => idx.key === "outputs");
      if (outVal != -1) { component.data.type.componentUIMetaData.advancedProperties[outVal].value = outputs.toString(); }

      advProperties.forEach(ctrl => {
        if (ctrl.isOptionsFromPreviousComponent) {
          ctrl.options = changes.selectedComponent.currentValue.misc['inputComponents'] || [];
        }
      });
      this.advancedControls = this.dynamicFormService.getControls(advProperties);
    }
    if (this.isDBSync) {
      this.dbSyncProperties = [...dbsyncControls];
      this.isValidDBSyncForm = (this.eventData.eventInfo.displayName === '') ? false : true;
      this.dbsyncService.getSettingById(this.eventData.eventInfo.dbSyncMetadata.connectionId).subscribe(resp => {
        if (resp && resp.success) {
          this.eventData.eventInfo.dbSyncMetadata.driver = resp.data.driver;
          const result = this.metaFormService.generate('comp_dbsync', this.dbSyncProperties,
            {
              data:
                { data: this.eventData.eventInfo.dbSyncMetadata }
            });
          this.controls = this.dynamicFormService.getControls(result.data);
          if (this.controls.length === 3) {
            let index = this.controls.findIndex(e => e.key === "saveMode")
            let findex = this.controls[index].options.findIndex(e => e.key === "upsert")
            this.controls[index].options[findex].controlSet[0].value = ''
          }
          this.controls = [...this.controls]
        }
      });
    }
  }

  hideingScala() {
    return this.hideComponents.includes(this.selectedComponent?.data?.type?.componentId)
  }

  cronValueChange(event) {
    this.cronExpression1 = event.target.value
  }

  onChangeCron1() {
    this.basicInfoForm.controls['triggerCron'].setValue(this.cronExpression1)
  }

  timeZoneSearch(event: KeyboardEvent): void {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues.filter(data =>
      data.value.toLowerCase().includes(filterValue.toLowerCase())
    );
  }

  timeZoneValueChange(event) {
    this.timeZoneOffset = ''
    this.timeZoneOffset = event.value
    this.timeZoneSparkandPysparkValues.find((data) => {
      if (data.value === event.value) {
        this.timeZoneCurrentValue = data.offset
        this.basicInfoForm.controls['timeZone'].setValue(this.timeZoneCurrentValue)
        this.basicInfoForm.controls['timeZoneString'].setValue(this.timeZoneOffset)
      }
    })
  }

  componentValidationActive(cId) {
    let validationComponents = [
      'comp_16502673664861011',
      'comp_16504342449773474',
      'comp_15514269309566784',
      'comp_15568858118113450',
      'comp_15837406714346233',
      'comp_15850510422115436',
      'comp_15837406714346200',
      'comp_16266709797858383',
      'comp_15318104637884144',
      'comp_15318102569555531',
      'comp_15317537306302889',
      'comp_15318103578744668',
      'comp_15317536254503819',
      'comp_15523161517076118',
      'comp_15319949792766270',
      'comp_15318102542939136',
      'comp_15318103848991875',
      'comp_15317537306300903',
      'comp_16497571506419526',
      'comp_16496682602539790',
      'comp_16189203547484122',
      'comp_16232387581854257',
      'comp_15451165139667573',
      'comp_16577972728791416',
      'comp_16576228771485847',
      'comp_16208848405744220',
      'comp_15478186197712307',
      'comp_15472114211486644',
      'comp_17091158138578061'
    ];
    return validationComponents.includes(cId);
  }

  ngOnInit() {
    this.basicInfoForm.valueChanges.subscribe((data) => {
      this.isBasicFormValid = (this.basicInfoForm.valid) ? true : false;
      if (this.isBasicFormValid && this.isDynamicFormValid) {
        this.isConfigurationFormValid = true;
        const data = this.basicInfoForm.value;
        data.componentMetaData = this.dynamicFormData;
        if (this.advancedFormData && this.isAdvancedFormValid) {
          sessionStorage.setItem('currentComponent', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            advancedDynamicInfo: this.advancedFormData,
            componentId: this.selectedComponent.data.type.componentId,
            id: this.selectedComponent.id
          }));
        } else {
          sessionStorage.setItem('currentComponent', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            componentId: this.selectedComponent.data.type.componentId,
            id: this.selectedComponent.id
          }));
        }
      }
    });
  }

  private rebindBasicInfo(data) {
    if (data.isComponentScheduled) {
      this.cronExpression1 = data?.componentScheduledDetails?.scheduleTime
      this.basicInfoForm.patchValue({
        triggerCron: data?.componentScheduledDetails?.scheduleTime || '',
        timeZoneString: data?.componentScheduledDetails?.timezoneString || '',
        timeZone: data?.componentScheduledDetails?.timeZone || '',
        pipelineType: data.invocationMethodType === 'scheduled' ? 'batch' : data.invocationMethodType || '',
        isComponentScheduled: data.isComponentScheduled,
        pipelineTypeValue: data.isComponentScheduled ? 'scheduled' : data.invocationMethodType || '',
        failoverEvent: data.onFailure || '',
        batchWindow: data.batchWindow || '',
        gracePeriod: data.gracePeriod || '60',
        partitioningFactor: data.partitioningFactor || 1,
        preConditionCheck: data.preConditionCheck,
        isDynamicAllocationEnabled: data.isDynamicAllocationEnabled || false,
        nodepoolValue: this.nodePoolDynamicValue === '' ? {} : this.nodePoolDynamicValue,
        deploymentType: data.deploymentType,
        containerImageVersion: data?.containerImageVersion,
        isSchedule: data.isScheduled,
        cronExpression: data.cronExpression,
        componentDesc: data.componentDesc || '',
      });
    } else {
      this.basicInfoForm.patchValue({
        pipelineType: data.invocationMethodType === 'scheduled' ? 'batch' : data.invocationMethodType || '',
        isComponentScheduled: data.isComponentScheduled,
        pipelineTypeValue: data.invocationMethodType || '',
        failoverEvent: data.onFailure || '',
        batchWindow: data.batchWindow || '',
        gracePeriod: data.gracePeriod || '60',
        partitioningFactor: data.partitioningFactor || 1,
        preConditionCheck: data.preConditionCheck,
        isDynamicAllocationEnabled: data.isDynamicAllocationEnabled || false,
        nodepoolValue: this.nodePoolDynamicValue === '' ? {} : this.nodePoolDynamicValue,
        deploymentType: data.deploymentType,
        containerImageVersion: data?.containerImageVersion,
        isSchedule: data.isScheduled,
        cronExpression: data.cronExpression,
        componentDesc: data.componentDesc || '',
      });
    }
    if (data.cronExpression !== '') {
      this.cronExpDiv = true;
      this.cronExp = data.cronExpression;
      this.basicInfoForm.controls['cronExpression'].enable();
    }
    this.nodePoolDynamicValue = ''
  }

  onChangeCronExpression() {
    this.cronExp = this.basicInfoForm.controls['cronExpression'].value;
    if (/^\d+ \* \* \* \*/.test(this.cronExp)) {
      this.cronExp = '*/' + this.cronExp;
    }
  }

  toggleComponentActivation() {
    this.isActive = !this.isActive;
    let status = this.isActive ? 'start' : 'stop';
    let id = this.selectedComponent?.data?.type?.componentInstanceId
    this.editorService.activeOrDeactivateComponent(this.pipelineInfo, this.selectedComponent.data.type, status).subscribe(result => {
      if (!result.success) {
        this.snackBarService.open((result.message), '', { type: 'error' });
      }
      const idx = this.pipelineInfo?.components.findIndex(c => c.componentInstanceId === id);
      if (idx > -1) {
        this.selectedComponent.data.type.action = status
        this.pipelineInfo.components[idx].action = status;
      }
      this.splitScreenChange.emit('Bottom');
      this.savePipeline.emit({ componentId: this.selectedComponent.data.type.componentId });
    }, error => {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.operation_Failed`), '', { type: 'error' });
    })
  }

  private initializeForm() {
    this.basicInfoForm = this.fb.group({
      pipelineType: ['', Validators.required],
      batchWindow: '',
      gracePeriod: ['60', Validators.required],
      failoverEvent: '',
      deploymentType: '',
      partitioningFactor: '',
      isDynamicAllocationEnabled: [false],
      containerImageVersion: [''],
      preConditionCheck: ['None'],
      isSchedule: [false],
      cronExpression: [{ value: '', disabled: true }],
      componentDesc: '',
      nodepoolValue: [''],
      pipelineTypeValue: ['', Validators.required],
      isComponentScheduled: [false],
      offsetValue: [''],
    });
  }
  nodePoolselected(key: string, event: MatOptionSelectionChange): void {
    if (event?.isUserInput) {
      this.nodePoolData = { key: key, value: event?.source?.value }
      this.setConfChangeFlag()
    }
  }

  nodeOffsetselected(event: MatSelectChange, currentValue: []) {
    this.timeStampValue = []
    this.timeStampValue.push(currentValue)
  }

  setConfChangeFlag() {
    this.confChanged = true;
  }

  getValidConfigFormData(ev: IPropertyFormData) {
    if (ev.isValid) {
      this.isConfigurationFormValid = true;
      this.configFormData = ev.data;
      if (this.advancedFormData && this.isAdvancedFormValid) {
        sessionStorage.setItem('currentComponent', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          advancedDynamicInfo: this.advancedFormData,
          componentId: this.selectedComponent.data.type.componentId,
          id: this.selectedComponent.id
        }));
      } else {
        sessionStorage.setItem('currentComponent', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          componentId: this.selectedComponent.data.type.componentId,
          id: this.selectedComponent.id
        }));
      }
    } else {
      this.isConfigurationFormValid = false;
    }
  }

  getValidFormData(ev: IPropertyFormData) {
    this.isBasicFormValid = false;
    this.isDynamicFormValid = false;
    this.isConfigurationFormValid = false;
    if (ev.isValid) {
      this.isDynamicFormValid = true;
      this.dynamicFormData = ev.data;
      if (this.selectedComponent?.data?.type?.componentId === 'comp_16738668355077191' || this.selectedComponent?.data?.type?.componentId === 'comp_17385927532235290') {
        if (this.selectedComponent?.misc?.outputComponents?.length === 2) {
          const eventDisplayName = this.selectedComponent.misc.outputComponents[1].value;
          const uiEvents = sessionStorage.getItem('ui.event');
          const eventList: any[] = JSON.parse(uiEvents) || [];
          const event = eventList.filter(e => e.displayName === eventDisplayName)[0]
          this.dynamicFormData.badRecordsEvent = event.eventName || '';
        } else {
          this.dynamicFormData.badRecordsEvent = '';
        }
      }
      if (this.basicInfoForm.valid) {
        ev.basicInfo = this.basicInfoForm.value;
        this.isBasicFormValid = true;
        const data = this.basicInfoForm.value;
        data.componentMetaData = this.dynamicFormData;
        if (this.advancedFormData && this.isAdvancedFormValid) {
          this.isConfigurationFormValid = true;
          sessionStorage.setItem('currentComponent', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            advancedDynamicInfo: this.advancedFormData,
            componentId: this.selectedComponent.data.type.componentId,
            id: this.selectedComponent.id
          }));
        } else {
          sessionStorage.setItem('currentComponent', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            componentId: this.selectedComponent.data.type.componentId,
            id: this.selectedComponent.id
          }));
        }
      }
    } else {
      this.dynamicFormData = {};
    }
  }

  getValidAdvancedFormData(ev: IPropertyAdvancedFormData) {
    if (ev.isValid) {
      this.isAdvancedFormValid = true;
      this.advancedFormData = ev.data;
      if (this.advancedFormData) {
        this.saveAdvancedData = ev.data['hasMultiInOut'] ? ev.data['hasMultiInOut'] : false;
        if (this.basicInfoForm.valid) {
          const data = this.basicInfoForm.value;
          data.componentMetaData = this.dynamicFormData;
        }
        sessionStorage.setItem('currentComponent', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          advancedDynamicInfo: this.advancedFormData,
          componentId: this.selectedComponent.data.type.componentId,
          id: this.selectedComponent.id
        }));
      } else {
        this.saveAdvancedData = false;
      }
    } else {
      this.isAdvancedFormValid = false;
    }
  }

  changeFlowChart(ev) {
    this.changeInOuts.emit(ev);
  }

  changeOperatorColor(ev) {
    this.operatorColor = {
      value: ev.value,
      compId: this.selectedComponent.id
    };
    if (ev.value === 'batch') {
      this.basicInfoForm.get('isDynamicAllocationEnabled')?.setValue(false);
      this.basicInfoForm.controls['pipelineType'].setValue(ev.value)
      this.basicInfoForm.controls['isComponentScheduled'].setValue(false)
      this.basicInfoForm.removeControl('triggerCron')
      this.basicInfoForm.removeControl('timeZoneString')
      this.basicInfoForm.removeControl('timeZone')
    }
    if (ev.value === 'scheduled') {
      this.timeZoneOffset = ''
      this.cronExpression1 = this.cronExpression1 !== '' ? this.cronExpression1 : '0 0/0 * 1/1 * ? *'
      this.basicInfoForm.controls['pipelineType'].setValue('batch')
      this.basicInfoForm.controls['isComponentScheduled'].setValue(true)
      this.basicInfoForm.addControl('triggerCron', new FormControl(this.cronExpression1, [Validators.required]))
      this.basicInfoForm.addControl('timeZoneString', new FormControl(this.timeZoneOffset))
      this.basicInfoForm.addControl('timeZone', new FormControl(this.timeZoneCurrentValue, [Validators.required]))
    } if (ev.value === 'realtime') {
      this.basicInfoForm.controls['isComponentScheduled'].setValue(false)
      this.basicInfoForm.controls['pipelineType'].setValue(ev.value)
      this.basicInfoForm.removeControl('triggerCron')
      this.basicInfoForm.removeControl('timeZoneString')
      this.basicInfoForm.removeControl('timeZone')
    }
  }

  changeFailoverEvent(ev) {
    this.selectedComponent.data.type.onFailure = ev.value;
  }

  getFailoverOptions() {
    this.allFailovers = [];
    const events = JSON.parse(sessionStorage.getItem('ui.flowchart'))
    const components = this.editorService.getPipelineComponents();
    for (let item of Object.keys(events.operators)) {
      if (events.operators[item] && events.operators[item].type.type === 'Event' && events.operators[item].type.isFailover) {
        this.allFailovers.push(events.operators[item].type)
      }
    }
    this.failoverOptions = this.allFailovers.filter(foEvent => {
      var flag = true;
      if (flag) {
        components.forEach(comp => {
          if (comp.data.data.onFailure === foEvent.eventName) {
            if (this.selectedComponent.id !== comp.id) {
              flag = false;
            }
          }
        });
      }
      return flag;
    })
    this.failoverList = JSON.stringify(this.failoverOptions);
  }

  searchInputChange(ev) {
    if (ev) {
      this.getFailoverOptions();
      this.failerSearchInput.nativeElement.value = ''
    }
  }

  filterFailureEvent(event) {
    const filterValue = event.target.value
    this.failoverOptions = JSON.parse(this.failoverList)
    this.failoverOptions = this.failoverOptions.filter(list => {
      return list.displayName.toLowerCase().includes(filterValue.trim().toLowerCase())
    })
  }

  changeFlowChartInput(ev) {
    this.changeInputs.emit(ev);
  }
  changeProperty(outputCount) {
    const event = {
      controlKey: 'outputsConfiguration',
      iterations: outputCount,
      formValues: {
        outputs: 0,
        conditionOutevent: []
      },
      removeEventFromEditor: true
    };
    this.dynamicFormComponent.changeSiblingControl(event);
  }

  deleteFCLink(ev) {
    this.deleteLinkWithIndex.emit(ev);
  }
  activateDeactivateComponent() {
    this.eventActivate = !this.eventActivate;
  }

  screenPlacementClose() {
    this.screenSize = 'Bottom';
    this.splitScreenChange.emit(this.screenSize);
  }

  screenPlacementCenter() {
    this.screenSize = (this.screenSize === 'Center') ? 'Top' : 'Center';
    this.splitScreenChange.emit(this.screenSize);
  }

  changeScriptValidityFlag(ev) {
    if (ev.isScript && this.selectedComponent.data.type.hasOwnProperty('componentInstanceId')
      && this.selectedComponent.data.type.componentInstanceId !== undefined) {
      this.isScriptValid = ev.valid;
    }
  }

  validateDName() {
    if (this.eventData.eventInfo.displayName === '') {
      this.isValidDBSyncForm = false;
    } else {
      this.isValidDBSyncForm = true;
    }
  }

  async saveComponentData() {
    this.sandBoxDuplicateName = true;
    if (this.selectedComponent.data.type.componentId === "comp_16424008887458903") {
      await this.validateSandboxReader(this.dynamicFormData)
    }
    if (this.isBasicFormValid && this.isDynamicFormValid && this.isAdvancedFormValid && this.sandBoxDuplicateName) {
      if (!this.dynamicFormData.hasOwnProperty('dataLossProtections') && !this.dynamicFormData.hasOwnProperty('startFrom')) {
        this.dynamicFormData = this.helperService.trimData(this.dynamicFormData);
      }
      const dynamicData = this.helperService.removeKeyFromObject(this.dynamicFormData, 'undefined');
      if (this.dynamicFormData.hasOwnProperty('directoryPath') && this.dynamicFormData.hasOwnProperty('copyDirectoryPath')
        && this.dynamicFormData.copyDirectoryPath === this.dynamicFormData.directoryPath) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.save_Failed`), "Directory Path & Copy Directory Path can't be same", { type: 'error' });
        return;
      }
      if (this.selectedComponent.data.type.componentId === 'comp_15317537306302889') {
        const properties = this.selectedComponent.data.type.componentUIMetaData.properties;
        const index = properties.findIndex((prop) => prop.key === 'snsTrigger');
        properties[index].value = dynamicData[properties[index].key];
        const optionIndex = properties[index].options.findIndex(o => o.key === false);
        let newControlSet = properties[index].options[optionIndex]['controlSet'];
        if (dynamicData[properties[index].key] && newControlSet && newControlSet.length) {
          for (let i = properties.length - 1; i >= 0; i--) {
            const item = properties[i];
            const idx = newControlSet.findIndex(p => p.key === item.key);
            if (idx > -1) {
              properties.splice(i, 1);
            }
          }
        }
      }
      if (this.confChanged) {
        if (this.configurationFormComponent) {
          var res = this.configurationFormComponent.saveConfiguration();
        }
        if (res) {
          this.savePipelineData.emit({ componentId: this.selectedComponent.data.type.componentId });
          this.confChanged = false;
        } else {
          return;
        }
      }
      if (this.saveAdvancedData) {
        dynamicData.hasMultiInOut = this.advancedFormData['hasMultiInOut'];
        dynamicData.multiInOut = this.advancedFormData['inputsConfiguration'];
      } else {
        const data = this.basicInfoForm.value;
        data.componentMetaData = data.componentMetaData ? data.componentMetaData : this.dynamicFormData;
        sessionStorage.setItem('currentComponent', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          componentId: this.selectedComponent.data.type.componentId,
          id: this.selectedComponent.id
        }));
      }
      this.saveFormData.emit({
        basicInfo: this.basicInfoForm.value,
        metaInfo: dynamicData
      });
      if (this.editorService.getRestrictCloseFlag()) {
        this.editorService.restrictPanelClose();
      } else {
        this.changeFlowchartOperatorColor.emit(this.operatorColor);
        this.splitScreenChange.emit('Bottom');
      }
    }

    if (this.offsetData.length === 1 || (this.offsetData.length > 0 && this.timeStampValue.length > 0)) {
      const updateValues = {
        outEvent: this.timeStampValue.length > 0 ? this.timeStampValue[0].outEvent : this.offsetData[0].outEvent,
        lastUpdatedOn: this.timeStampValue.length > 0 ? this.timeStampValue[0].lastUpdatedOn : this.offsetData[0].lastUpdatedOn,
        oldComponentInstId: this.timeStampValue.length > 0 ? this.timeStampValue[0].componentInstId : this.offsetData[0].componentInstId,
        type: this.selectedComponent.data.type.deploymentType,
        pipelineId: this.pipelineInfo.pipelineId,
        componentInstId: this.selectedComponent.data.type.componentInstanceId
      }
      this.editorService.updateTimeStampValues(updateValues).subscribe((res) => {

      })
    }
  }

  validateSandboxReader(event: any): Promise<any> {
    return new Promise((resolve, reject) => {
      let sandboxWriterTable = event.sandboxWriterTable
      let sandboxWriterFileType = event.sandboxWriterFileType
      const name = sandboxWriterTable + '.' + sandboxWriterFileType;
      const data = {
        method: 'POST',
        data: {
          "filename": name,
          "spacekey": sessionStorage.getItem('bvz_spacekey'),
          token: localStorage.getItem('bvz_token')
        }
      };
      this.editorService.validateSandboxName(data).subscribe(
        (result) => {
          if (result.isExists === true) {
            this.snackBarService.open(name + ' File already exists please rename it', "Sandbox Name Duplicate", { type: 'error' });
            this.sandBoxDuplicateName = false;
          } else {
            this.sandBoxDuplicateName = true;
          }
          resolve(true);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  validateConnection() {
    let data = {
      connectionDetails: this.helperService.trimData(this.dynamicFormData),
      componentType: this.selectedComponent.data.type.componentGroup.toLowerCase(),
      componentId: this.selectedComponent.data.type.componentId,
      spacekey: sessionStorage['bvz_spacekey']
    };
    this.loadSpinnerValidation = true;
    this.editorService.validateConnection(data).subscribe(resp => {
      if (resp && resp.success) {
        this.isValidationSuccess = true;
        let response = resp.data;
        if (response && response.success === 'true' && response.message) {
          let validationCtrl = this.controls.find(ctrl => ctrl.isConnectionValidate === true);
          if (validationCtrl) {
            let autoOptions = [];
            response.tablenames.map(val => autoOptions.push({
              key: val,
              value: val
            }));
            validationCtrl.options = autoOptions;
            validationCtrl.validationOptions = autoOptions;
            validationCtrl.disabled = false;
            validationCtrl.isDynamic = true;
            this.cdr.detectChanges();
          }
          this.snackBarService.open(response.message, '', { type: 'success' });
        } else if (response && response.message) {
          let snackbarRef = this.snackBar.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.connection_Failed`), 'View More...', {
            duration: 5000,
            horizontalPosition: "center",
            panelClass: ["dp-toast-error"],
            verticalPosition: "top"
          });
          snackbarRef.onAction().subscribe(() => {
            this.dialog.open(AppDialogComponent, {
              width: 'auto',
              data: {
                header: this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.headers.connection_Failed`),
                body: response.message,
                optionPositive: 'CLOSE'
              },
              disableClose: true
            });
          });
        }
      } else {
        if (resp && resp.error) {
          this.snackBarService.open(resp.error, '', { type: 'error' });
        } else if (resp && resp.message) {
          this.snackBarService.open(resp.message, '', { type: 'error' });
        }
      }
      this.loadSpinnerValidation = false;
    }, error => {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.operation_Failed`), '', { type: 'error' });
      this.loadSpinnerValidation = false;
    })
  }

  changeIntelligent(ev) {
    this.intelligentMsg = ev.checked
    this.basicInfoForm.get('isDynamicAllocationEnabled')?.setValue(ev.checked);
  }

  cronEnableDisable() {
    if (this.basicInfoForm.controls['isSchedule'].value) {
      this.basicInfoForm.controls['cronExpression'].enable();
      this.cronExpDiv = true;
    } else {
      this.basicInfoForm.controls['cronExpression'].disable();
      this.cronExpDiv = false;
    }
  }

  private deleteSelectedItem(): void {
    this.removeComponent.emit({ id: this.selectedComponent.id });
  }

  private confirmationDialog(data): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.success && result.action === 'delete-component') {
        this.deleteSelectedItem();
      }
    });
  }

  createkafkaEventForm() {
    this.kafkaEventForm = this.fb.group({
      displayName: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9._\-]+$')]],
      pipelineId: [''],
      partitions: [3, [Validators.required, Validators.min(1), Validators.max(100)]],
      maxOutput: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      isFailover: [false],
      eventDuration: [''],
      eventName: [''],
      isShared: [false],
      isMapped: [false],
      spaceKey: sessionStorage.getItem('bvz_spacekey')
    })
  }

  saveEventData() {
    if (this.kafkaEventForm.valid && this.eventComponentComponent) {
      const eventData = this.kafkaEventForm.getRawValue()
      this.eventComponentComponent.event = eventData
      this._eventService.updateEvent(eventData).subscribe(result => {
        if (result.success && result.data) {
          this.componentName = result.data.displayName;
          this.eventComponentComponent['event']['inputCount'] = eventData.isFailover ? 0 : 1;
          this.eventComponentComponent['event']['outputCount'] = eventData.maxOutput;
          this.updateComponentName({ isEvent: true });
        } else {
          this.snackBarService.open(result.message, '', { type: 'error' });
        }
      })
    }
  }

  saveDBSyncData() {
    let data = {
      eventName: this.eventData.eventInfo.eventName,
      displayName: this.eventData.eventInfo.displayName,
      pipelineId: this.eventData.eventInfo.pipelineId,
      isShared: this.eventData.eventInfo.isShared,
      eventType: this.eventData.eventInfo.eventType,
      dbSyncMetadata: this.dynamicFormData,
      isFailover: this.eventData.eventInfo.isFailover,
      spaceKey: sessionStorage.getItem("bzv_spacekey")
    }
    data.dbSyncMetadata.connectionId = this.eventData.eventInfo.dbSyncMetadata.connectionId;
    data.dbSyncMetadata.driver = this.eventData.eventInfo.dbSyncMetadata.driver;
    this._eventService.updateEvent(data).subscribe(result => {
      if (result.success) {
        let $flowchart = $('#dp_flowchart');
        let flowchartData = $flowchart.flowchart('getData');
        flowchartData.operators[this.eventData.eventInfo.UiId].type.displayName = this.eventData.eventInfo.displayName;
        flowchartData.operators[this.eventData.eventInfo.UiId].type.dbSyncMetadata = data.dbSyncMetadata;
        flowchartData.operators[this.eventData.eventInfo.UiId].type.saveDBSyncData = true;
        $flowchart.flowchart('setData', flowchartData);
        this.componentName = this.eventData.eventInfo.displayName;
        setTimeout(() => {
          this.updateComponentName(data);
        }, 1500);
      } else {
        this.snackBarService.open(result.errorMessage, '', { type: 'error' });
      }
    })
  }

  flushEvent() {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush_Data`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_flush_event_data`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.sameNames.cancel`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === 'FLUSH') {
        this._eventService.flushEvent(this.eventComponentComponent['event']).subscribe(result => {
          if (
            result &&
            result.success
          ) {
            this.snackBarService.open(result.message, '', { type: 'success' });
          } else {
            this.snackBarService.open(result.message, '', { type: 'error' });
          }
        }, error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.event_flush_service_failed`), 'Try Again!', { type: 'error' });
        })
      }
    });
  }

  deleteConfirmation() {
    if (!this.pipelineInfo.isRunning) {
      const content = this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.dialogConfig.do_you_want_to_delete`
      ) + ` ${this.selectedComponent.title}?`;
      const dialogConfiguration = {
        title: 'Confirm',
        content: content,
        action: 'delete-component',
        showClose: false
      };
      this.confirmationDialog(dialogConfiguration);
    }
  }

  omitSpecials(ev: KeyboardEvent) {
    let k = ev.charCode;
    if ((k > 64 && k < 91) || (k > 96 && k < 123) || k === 8 || k === 32 || (k >= 48 && k <= 57) || k === 45 || k === 95) {
    } else {
      event.preventDefault();
    }
  }

  isValidName(name) {
    for (let char of name) {
      const k = char.charCodeAt(0);
      if ((k > 64 && k < 91) || (k > 96 && k < 123) || k === 8 || k === 32 || (k >= 48 && k <= 57) || k === 45 || k === 95) {
        continue;
      } else {
        return false;
      }
    }
    return true;
  }

  onEditButtonClick() {
    this.isEditName = true;
    this.editComponentdata();
  }

  editComponentdata() {
    this.allComponentNames = []
    const flowchartJSON = sessionStorage.getItem('ui.flowchart');
    if (flowchartJSON) {
      const flowchart = JSON.parse(flowchartJSON);
      for (const operatorKey in flowchart.operators) {
        if (flowchart.operators.hasOwnProperty(operatorKey)) {
          const operator = flowchart.operators[operatorKey];
          this.allComponentNames.push(operator.type.name);
        }
      }
    }
  }

  updateComponentName(data?) {
    if (!this.selectedComponent.data.type.hasOwnProperty('eventName') && this.componentName !== '' && !isNaN(Number(this.componentName.trim().charAt(0)))) {
      this.componentName = this.selectedComponent.title;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.component_name_must_not_begin_with_a_numeral`), "Name can't start with a digit", { type: 'error' });
      return false;
    }
    if (this.componentName !== '') {
      if (this.componentName.length > 20 && !data?.isEvent && !this.isDBSync) {
        this.componentName = this.selectedComponent.title;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.name_length_cannot_exceed_20_characters`), "Name length cannot be more than 20 characters", { type: 'error' });
        return false;
      }
      if (this.componentName !== this.selectedComponent.title && this.allComponentNames.includes(this.componentName)) {
        this.componentName = this.selectedComponent.title;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.component_name_must_be_unique`), "Component Name Must be Unique Always", { type: 'error' });
      }
      if (!data?.isEvent && !this.isDBSync) {
        if (this.isValidName(this.componentName)) {
          this.isEditName = !this.isEditName;
          this.selectedComponent.title = this.componentName;
        } else {
          this.componentName = this.selectedComponent.title;
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.save_Failed`), "Name cannot have special characters", { type: 'error' });
          return false;
        }
      }
    } else {
      this.componentName = this.selectedComponent.title;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.component_Name_Must_Not_Be_Empty`), "Name can't be empty", { type: 'error' });
      return false;
    }
    if (this.eventComponentComponent) {
      this.onComponentNameChange.emit(this.eventComponentComponent['event']);
    } else if (this.isDBSync) {
      this.onComponentNameChange.emit(data);
    } else {
      this.onComponentNameChange.emit(this.componentName);
    }
  }

  loadPreviewData(event: MatTabChangeEvent) {
    const tab = event.tab.textLabel;
    if (tab === 'Preview') {
      this.eventPreviewComponent.loadData();
    }
    if (tab === 'Meta Info') {
      this.eventMetadataComponent.refreshData()
    }
  }

  private isJsonString(str) {
    try {
      return JSON.parse(str);
    } catch (e) {
      return [];
    }
  }

  loadPodData(event: MatTabChangeEvent) {
    const tab = event.tab.textLabel;
    if (tab === 'System Logs') {
      this.podLogsComponent.getPodLogs(this.selectedComponent.data.type.componentInstanceId, this.pipelineInfo.pipelineId, this.selectedComponent.data.type.componentId);
    }
    if (tab === 'Meta Information') {
      const comPipeline = this.base64Service.decode(sessionStorage.getItem('com.pipeline'))
      const pipeline = this.isJsonString(comPipeline)
      const idx = pipeline.findIndex(e => e.id === this.selectedComponent.id)
      if (this.selectedComponent.data.type.componentId
        && idx > -1) {
        this.enableLoader = true;
        setTimeout(() => {
          this.enableLoader = false;
          this.cdr.detectChanges();
        }, 1000)
      }
    }
  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
  }
}
