import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { HelperService } from '../../../../core/helper/helper.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { ConfirmDialogComponent } from '../../workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { JobEditorService } from '../job-editor.service';
import { IPropertyAdvancedFormData, IPropertyFormData } from '../model/property.model';
import { TaskMetaFormService } from '../task-meta-generator/task-meta-form.service';
import * as _ from 'lodash';
import { DynamicJobFormService } from './dynamic-form/dynamic-job-form.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { DynamicFormComponent } from './dynamic-form/dynamic-form.component';
import { AppDialogComponent } from '../../../../modules/settings/modal-dialog/dialog';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { PreviewDataComponent } from './preview-data/preview-data.component';
import { TaskLogPanelComponent } from '../task-log-panel/task-log-panel.component';
import { PreviewSchemaComponent } from './preview-schema/preview-schema.component';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { JobConfigurationFormComponent } from './job-configuration-form/job-configuration-form.component';
declare let $;
let dataSource = [];
@Component({
  selector: 'app-job-property-component',
  templateUrl: './job-property-component.component.html',
  styleUrls: ['./job-property-component.component.css']
})
export class JobPropertyComponentComponent implements OnInit {
  private dynamicFormData: any = {};
  private advancedFormData: any = {};
  private configFormData: any = {};
  basicInfoForm: UntypedFormGroup;
  eventActivate: boolean = false;
  isAdvancedFormValid: boolean = true;
  sandBoxDuplicateName: boolean = true;
  isValidDBSyncForm: boolean = true;
  isScriptValid: boolean = true;
  isDynamicFormValid: boolean = false;
  isConfigurationFormValid: boolean = false;
  loadSpinnerValidation: boolean = false;
  isValidation: boolean = true;
  isValidationSuccess: boolean = true;
  confChanged: boolean = false;
  saveAdvancedData: boolean = false;
  controls: any = [];
  advancedControls: any = [];
  isLink: boolean = false;
  selectedIndex = 0;
  nameMarginLeft: string = '0px'
  maxlength: number = 7;
  minValue: number = 1;
  maxValue: number = 1000000;
  isEditName: boolean = false;
  selTab: number = 0;
  componentName: string = '';
  pipelineTypeOptions: any = [];
  noScheduler: boolean = true;
  showDeleteLinkButton: boolean = true;
  eventData: any;
  isActive: boolean = false;
  noOfRecords: string;
  enableLoader: boolean = false;
  displayedColumns: string[] = ['partition', 'startOffsets', 'endOffsets', 'totalRecords'];
  dataSource = new MatTableDataSource<any>(dataSource);
  dbSyncProperties: Array<Object> = [];

  public cronExp = '* * * * *';
  public cronConfig = {
    multiple: true,
    quartz: false,
    bootstrap: false
  };
  allJobNames: any[] = []
  @Input('component') selectedComponent: any;
  @Input('size') screenSize: any;
  @Input('jobInfo') jobInfo: any;
  // tslint:disable-next-line:no-output-on-prefix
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
  @ViewChild(PreviewDataComponent, { static: false }) eventPreviewComponent: PreviewDataComponent;
  @ViewChild(PreviewSchemaComponent, { static: false }) previewSchemaComponent: PreviewSchemaComponent;
  @ViewChild(TaskLogPanelComponent, { static: false }) taskLogPanelComponent: TaskLogPanelComponent;
  @ViewChild(JobConfigurationFormComponent, { static: false }) jobConfigurationFormComponent: JobConfigurationFormComponent;

  constructor(
    private fb: UntypedFormBuilder,
    public dialog: MatDialog,
    private helperService: HelperService,
    private snackBarService: SnackBarService,
    private snackBar: MatSnackBar,
    private dynamicFormService: DynamicJobFormService,
    private jobEditorService: JobEditorService,
    private metaFormService: TaskMetaFormService,
    private cdr: ChangeDetectorRef,
    private TranslatePipeService: TranslatePipeService
  ) {
    this.initializeForm();
  }

  ngOnChanges(changes) {
    if (!changes.selectedComponent) {
      return false;
    }
    this.componentName = (this.selectedComponent && this.selectedComponent.title) ? this.selectedComponent.title : '';
    this.noScheduler = true;
    this.controls = [];
    this.advancedControls = [];
    this.isScriptValid = true;
    this.basicInfoForm.get('pipelineType').setValue('');
    this.basicInfoForm.get('failoverEvent').setValue('');
    const component = changes.selectedComponent.currentValue;
    this.isLink = (component && component.data.type.hasOwnProperty('isLink')) ? true : false;
    this.isValidation = (component && component.data.type.hasOwnProperty('taskId')
      && this.componentValidationActive(component.data.type.taskId)) ? true : false;
    this.showDeleteLinkButton = true;
    if (this.isLink) {
      const $flowchart = $('#job_flowchart');
      const flowchartData = $flowchart.flowchart('getData');
      this.showDeleteLinkButton = flowchartData.operators[component.data.type.data.fromOperator].type.isShared ? false : true;
    }
    if (component && component.data.type.taskUIMetaData && component.data.type.taskUIMetaData.hasOwnProperty('properties')) {
      setTimeout(() => {
        this.selTab = 0;
      }, 500);
      this.enableLoader = true;
      setTimeout(() => {
        this.enableLoader = false;
        this.cdr.detectChanges();
      }, 700)
      let properties = component.data.type.taskUIMetaData.properties;
      this.basicInfoForm.controls['pipelineType'].setValue(component.data.type.invocationMethodType);
      this.basicInfoForm.controls['isDynamicAllocationEnabled'].setValue(component.data.type.isDynamicAllocationEnabled ? component.data.type.isDynamicAllocationEnabled : false);
      this.basicInfoForm.controls['partitioningFactor'].setValue(component.data.type.partitioningFactor ? component.data.type.partitioningFactor : 1);
      this.basicInfoForm.controls['batchWindow'].setValue(!!component.data.type.batchWindow ? component.data.type.batchWindow : '');
      this.basicInfoForm.controls['gracePeriod'].setValue(!!component.data.type.gracePeriod ? component.data.type.gracePeriod : '60');
      this.isActive = component.data.type.action === 'start' ? true : false;
      this.pipelineTypeOptions = component.data.type.taskUIMetaData.invocationTypes || [{
        "key": "realtime",
        "label": "Real-Time"
      }, {
        "key": "batch",
        "label": "Batch"
      }];
      const response = this.jobEditorService.getTaskDataById(component.id);
      if (response && response.hasOwnProperty('data')) {
        this.rebindBasicInfo(response['data']['data']['data']);
      }
      if (response.success) {
        const result = this.metaFormService.generate(component.data.type.taskId, properties, response['data']);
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
      } else if (component.data.type.taskId === 'task_16722260008056727') {
        const index = properties.findIndex((prop) => prop.key === 'snsTrigger');
        if (index > -1) {
          const optionIndex = properties[index].options.findIndex(o => o.key === false);
          let newControlSet = [];
          newControlSet = properties[index].options[optionIndex]['controlSet'];
          properties.splice(index, 0, ...newControlSet);
        }
      }
      properties.forEach(ctrl => {
        if (ctrl.isOptionsFromPreviousComponent) {
          ctrl.options = changes.selectedComponent.currentValue.misc['inputComponents'] || [];
        }
      });
      this.controls = this.dynamicFormService.getControls(properties);
    }
    if (component && component.data.type.taskUIMetaData && component.data.type.taskUIMetaData.hasOwnProperty('advancedProperties')) {
      let advProperties = component.data.type.taskUIMetaData.advancedProperties;
      this.isAdvancedFormValid = false;
      const inputs = Object.keys(component.data.properties.inputs).length;
      const outputs = Object.keys(component.data.properties.outputs).length;
      const inIDX = component.data.type.taskUIMetaData.advancedProperties.findIndex(idx => idx.key === "inputsConfiguration");
      const tempInProperty = component.data.type.taskUIMetaData.advancedProperties[inIDX].properties[0];
      let disableTrueForAllControls = false;
      component.data.type.taskUIMetaData.advancedProperties[inIDX].properties = [];
      let count = 0;
      while (count < inputs) {
        component.data.type.taskUIMetaData.advancedProperties[inIDX].properties.push(tempInProperty);
        count++;
      }
      if (component.misc.inputComponents.length > 0) {
        let prop = Object.assign([], component.data.type.taskUIMetaData.advancedProperties[inIDX].properties);
        let testArr = [];
        const response = this.jobEditorService.getTaskDataById(component.id);
        let inputsConfiguration = [];
        if (response.success) {
          inputsConfiguration = response['data']['data']['data']['taskMetaData']['multiInOut'];
          const multiInOutFlag = component.data.type.taskUIMetaData.advancedProperties.findIndex(idx => idx.key === "hasMultiInOut");
          const multiInOutVal = response['data']['data']['data']['taskMetaData']['hasMultiInOut'];
          component.data.type.taskUIMetaData.advancedProperties[multiInOutFlag].value = multiInOutVal ? multiInOutVal : false;
          if (!multiInOutVal) {
            disableTrueForAllControls = true;
          }
        }
        const $flowchart = $('#job_flowchart');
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
                  newProp.options = [{ key: eventObject.type.eventName, value: eventObject.type.taskName }];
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
        component.data.type.taskUIMetaData.advancedProperties[inIDX].properties = testArr;
        if (disableTrueForAllControls) {
          component.data.type.taskUIMetaData.advancedProperties[inIDX].disabled = disableTrueForAllControls;
        }
      }
      const outIDX = component.data.type.taskUIMetaData.advancedProperties.findIndex(idx => idx.key === "outputsConfiguration");
      if (outIDX != -1) {
        const tempOutProperty = component.data.type.taskUIMetaData.advancedProperties[outIDX].properties[0];
        component.data.type.taskUIMetaData.advancedProperties[outIDX].properties = [];
        count = 0;
        while (count < outputs) {
          component.data.type.taskUIMetaData.advancedProperties[outIDX].properties.push(tempOutProperty);
          count++;
        }
        if (component.misc.outputComponents) {
          const outValues = [];
          component.misc.outputComponents.forEach(p => { outValues.push(p.value) });
          outValues.forEach(val => {
            component.data.type.taskUIMetaData.advancedProperties[outIDX].properties.forEach(prp => {
              prp[0].options.push({
                key: val,
                value: val
              });
            });
          });
        }
      }
      const inVal = component.data.type.taskUIMetaData.advancedProperties.findIndex(idx => idx.key === "inputs");
      component.data.type.taskUIMetaData.advancedProperties[inVal].value = inputs.toString();
      if (disableTrueForAllControls) {
        component.data.type.taskUIMetaData.advancedProperties[inVal].disabled = disableTrueForAllControls;
      }
      const outVal = component.data.type.taskUIMetaData.advancedProperties.findIndex(idx => idx.key === "outputs");
      if (outVal != -1) { component.data.type.taskUIMetaData.advancedProperties[outVal].value = outputs.toString(); }

      advProperties.forEach(ctrl => {
        if (ctrl.isOptionsFromPreviousComponent) {
          ctrl.options = changes.selectedComponent.currentValue.misc['inputComponents'] || [];
        }
      });
      this.advancedControls = this.dynamicFormService.getControls(advProperties);
    }
    if (this.selectedComponent?.data?.type?.taskId === 'task_16749735282983302' ||
      this.selectedComponent?.data?.type?.taskId === 'task_16749730293616676') {
      this.enableLoader = true;
      setTimeout(() => {
        this.enableLoader = false;
        this.cdr.detectChanges();
      }, 1000)
    }
  }

  ngOnInit() {
    this.basicInfoForm.valueChanges.subscribe((data) => {
      if (this.isDynamicFormValid) {
        this.isConfigurationFormValid = true;
        const data = this.basicInfoForm.value;
        data.taskMetaData = this.dynamicFormData;
        if (this.advancedFormData && this.isAdvancedFormValid) {
          sessionStorage.setItem('currentTask', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            advancedDynamicInfo: this.advancedFormData,
            taskId: this.selectedComponent.data.type.taskId,
            id: this.selectedComponent.id
          }));
        } else {
          sessionStorage.setItem('currentTask', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            taskId: this.selectedComponent.data.type.taskId,
            id: this.selectedComponent.id
          }));
        }
      }
    });
  }

  componentValidationActive(cId) {
    let validationComponents = [
      'task_16722237978536342',
      'task_16722243226854614',
      'task_16722260008056727',
      'task_16722275102116714',
      'task_16722315045651978',
      'task_16722346154233076',
      'task_16722350906501698',
      'task_16722889300219724',
      'task_16722905053795209',
      'task_16722910931521137',
      'task_17096156336328786'
    ];
    return validationComponents.includes(cId);
  }

  private rebindBasicInfo(data) {
    this.basicInfoForm.setValue({
      pipelineType: data.invocationMethodType || '',
      failoverEvent: data.onFailure || '',
      batchWindow: data.batchWindow || '',
      gracePeriod: data.gracePeriod || '60',
      partitioningFactor: data.partitioningFactor || 1,
      isDynamicAllocationEnabled: data.isDynamicAllocationEnabled || false,
    });
  }

  private initializeForm() {
    this.basicInfoForm = this.fb.group({
      pipelineType: [''],
      batchWindow: '',
      gracePeriod: ['60', Validators.required],
      failoverEvent: '',
      partitioningFactor: '',
      isDynamicAllocationEnabled: [false],
    });
  }

  setConfChangeFlag() {
    this.confChanged = true;
  }

  getValidConfigFormData(ev: IPropertyFormData) {
    if (ev.isValid) {
      this.isConfigurationFormValid = true;
      this.configFormData = ev.data;
      if (this.advancedFormData && this.isAdvancedFormValid) {
        sessionStorage.setItem('currentTask', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          advancedDynamicInfo: this.advancedFormData,
          taskId: this.selectedComponent.data.type.taskId,
          id: this.selectedComponent.id
        }));
      } else {
        sessionStorage.setItem('currentTask', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          taskId: this.selectedComponent.data.type.taskId,
          id: this.selectedComponent.id
        }));
      }
    } else {
      this.isConfigurationFormValid = false;
    }
  }

  getValidFormData(ev: IPropertyFormData) {
    this.isDynamicFormValid = false;
    this.isConfigurationFormValid = false;
    if (ev.isValid) {
      this.isDynamicFormValid = true;
      this.dynamicFormData = ev.data;
      if (this.basicInfoForm.valid) {
        ev.basicInfo = this.basicInfoForm.value;
        const data = this.basicInfoForm.value;
        data.taskMetaData = this.dynamicFormData;
        if (this.advancedFormData && this.isAdvancedFormValid) {
          this.isConfigurationFormValid = true;
          sessionStorage.setItem('currentTask', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            advancedDynamicInfo: this.advancedFormData,
            taskId: this.selectedComponent?.data?.type?.taskId,
            id: this.selectedComponent?.id
          }));
        } else {
          sessionStorage.setItem('currentTask', JSON.stringify({
            basicInfo: this.basicInfoForm.value,
            dynamicInfo: this.dynamicFormData,
            taskId: this.selectedComponent?.data?.type?.taskId,
            id: this.selectedComponent?.id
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
          data.taskMetaData = this.dynamicFormData;
        }
        sessionStorage.setItem('currentTask', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          advancedDynamicInfo: this.advancedFormData,
          taskId: this.selectedComponent.data.type.taskId,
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

  changeFailoverEvent(ev) {
    this.selectedComponent.data.type.onFailure = ev.value;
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
    if (ev.isScript && this.selectedComponent.data.type.hasOwnProperty('taskInstanceId')
      && this.selectedComponent.data.type.taskInstanceId !== undefined) {
      this.isScriptValid = ev.valid;
    }
  }

  validateDName() {
    if (this.eventData.eventInfo.taskName === '') {
      this.isValidDBSyncForm = false;
    } else {
      this.isValidDBSyncForm = true;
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
      this.jobEditorService.validateSandboxName(data).subscribe(
        (result) => {
          if (result.isExists === true) {
            this.snackBarService.open(name + ' File already exists please rename it' , "Sandbox Name Duplicate", { type: 'error' });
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

  async saveComponentData() {
    this.sandBoxDuplicateName = true
    if (this.selectedComponent.data.type.taskId === "task_16749735282983302") {
      await this.validateSandboxReader(this.dynamicFormData)
    }
    if (this.isDynamicFormValid && this.isAdvancedFormValid && this.sandBoxDuplicateName) {
      if (!this.dynamicFormData.hasOwnProperty('formula') && !this.dynamicFormData.hasOwnProperty('startFrom')) {
        this.dynamicFormData = this.helperService.trimData(this.dynamicFormData);
      }
      const dynamicData = this.helperService.removeKeyFromObject(this.dynamicFormData, 'undefined');
      if (this.dynamicFormData.hasOwnProperty('directoryPath') && this.dynamicFormData.hasOwnProperty('copyDirectoryPath')
        && this.dynamicFormData.copyDirectoryPath === this.dynamicFormData.directoryPath) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.save_Failed`) , "Directory Path & Copy Directory Path can't be same", { type: 'error' });
        return;
      }
      if (this.saveAdvancedData) {
        dynamicData.hasMultiInOut = this.advancedFormData['hasMultiInOut'];
        dynamicData.multiInOut = this.advancedFormData['inputsConfiguration'];
      } else {
        const data = this.basicInfoForm.value;
        data.taskMetaData = data.taskMetaData ? data.taskMetaData : this.dynamicFormData;
        sessionStorage.setItem('currentTask', JSON.stringify({
          basicInfo: this.basicInfoForm.value,
          dynamicInfo: this.dynamicFormData,
          taskId: this.selectedComponent.data.type.taskId,
          id: this.selectedComponent.id
        }));
      }
      // let dockerConfig
      // if(this.jobConfigurationFormComponent){
      //  dockerConfig = this.jobConfigurationFormComponent.configDetails.value.dockerConfig
      // }
      this.saveFormData.emit({
        basicInfo: this.basicInfoForm.value,
        metaInfo: dynamicData
        // dockerConfig: dockerConfig
      });
      if (this.jobEditorService.getRestrictCloseFlag()) {
        this.jobEditorService.restrictPanelClose();
      } else {
        const operatorColor = {
          value: 'batch',
          compId: this.selectedComponent.id
        };
        this.changeFlowchartOperatorColor.emit(operatorColor);
        this.splitScreenChange.emit('Bottom');
      }
    }
  }

  validateConnection() {
    let data = {
      connectionDetails: this.helperService.trimData(this.dynamicFormData),
      componentType: this.selectedComponent.data.type.group.toLowerCase(),
      componentId: this.selectedComponent.data.type.taskId,
      spacekey: sessionStorage['bvz_spacekey']
    };
    this.loadSpinnerValidation = true;
    this.jobEditorService.validateConnection(data).subscribe(resp => {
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
                  `pipelineAllData.snackBar.connection_Failed`) ,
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
          `pipelineAllData.snackBar.operation_Failed`) , '', { type: 'error' });
      this.loadSpinnerValidation = false;
    })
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

  deleteConfirmation() {
    const content =  this.TranslatePipeService.BDBtranslateService(
      `pipelineAllData.dialogConfig.do_you_want_to_delete`
    ) + ` ${this.selectedComponent.title}?`;
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
      content: content,
      action: 'delete-component',
      showClose: false
    };
    this.confirmationDialog(dialogConfiguration);
  }

  omitSpecials(ev: KeyboardEvent) {
    let k = ev.charCode;
    if ((k > 64 && k < 91) || (k > 96 && k < 123) || k === 8 || k === 32 || (k >= 48 && k <= 57) || k === 45 || k === 95) {
    } else {
      event.preventDefault();
    }
  }

  onEditButtonClick() {
    this.isEditName = true;
    this.editJobdata();
  }

  editJobdata() {
    this.allJobNames = []
    const flowchartJSON = sessionStorage.getItem('ui.flowchart');
    if (flowchartJSON) {
      const flowchart = JSON.parse(flowchartJSON);
      for (const operatorKey in flowchart.operators) {
        if (flowchart.operators.hasOwnProperty(operatorKey)) {
          const operator = flowchart.operators[operatorKey];
          this.allJobNames.push(operator.type.name);
        }
      }
    }
  }

  updateComponentName(data?) {
    if (!this.selectedComponent.data.type.hasOwnProperty('eventName') && this.componentName !== '' && !isNaN(Number(this.componentName.charAt(0)))) {
      this.componentName = this.selectedComponent.title;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.save_Failed`), "Name can't start with a digit", { type: 'error' });
      return false;
    }
    if (this.componentName !== '') {
      if (this.componentName !== this.selectedComponent.title && this.allJobNames.includes(this.componentName)) {
        this.componentName = this.selectedComponent.title;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.task_Name_Must_Be_Unique`) , "Task Name Must be unique always", { type: 'error' });
      }
      this.isEditName = !this.isEditName;
      this.selectedComponent.title = this.componentName;
      this.onComponentNameChange.emit(this.componentName);
    } else {
      this.componentName = this.selectedComponent.title;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.save_Failed`) , "Name can't be empty", { type: 'error' });
      return false;
    }
  }

  loadPreviewData(event: MatTabChangeEvent) {
    const tab = event.tab.textLabel;
    if (tab === 'Preview Data') {
      this.eventPreviewComponent.refreshData();
    }
    if (tab === 'Preview Schema') {
      this.previewSchemaComponent.refreshSchema();
    }
    if (tab === 'Logs') {
      this.taskLogPanelComponent.getTaskLogs();
    }
    if (tab === 'Meta Information') {
      this.enableLoader = true;
      setTimeout(() => {
        this.enableLoader = false;
        this.cdr.detectChanges();
      }, 1000)
    }
  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
  }
}
