import { Component, OnInit, Input, OnChanges, EventEmitter, Output } from '@angular/core';
import { ControlModel } from '../dynamic-form/model/control.model';
import { ComponentConfigurationService } from '../../../service/component-configuration.service';
import { UntypedFormGroup, Validators } from '@angular/forms';
import { DynamicFormControlService } from '../dynamic-form/dynamic-form-control.service';
import { TextboxControl } from '../dynamic-form/controls/textbox.control';
import { IterableControl } from '../dynamic-form/controls/iterable.control';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { ExternalService } from '../../../../core/services/external.service';
import { MatOptionSelectionChange } from '@angular/material/core';

@Component({
  selector: 'app-configuration-form',
  templateUrl: './configuration-form.component.html',
  styleUrls: ['./configuration-form.component.css'],
  providers: [DynamicFormControlService]
})

export class ConfigurationFormComponent implements OnInit, OnChanges {
  confForm: UntypedFormGroup;
  compInvocationType: string;
  showConfiguration: boolean = true;
  componentConfig: Object = {};
  configuration: Object = {};
  deploymentType: string;
  ctrl: Array<any> = [];
  controls: ControlModel<any>[] = [];
  nodePools: any[] = [];

  @Input() pipelineResources: string;
  @Input() excepoolData: any;
  @Input() component: ControlModel<any>[] = [];
  @Output('onConfChange') onConfChange: EventEmitter<any> = new EventEmitter<any>();
  @Output('onConfigSubmit') sendConfigFormData: EventEmitter<any> = new EventEmitter<any>();
  @Input("takeFromServiceStaticVariable") takeFromServiceStaticVariable: boolean = false;
  @Input("cssForSPC") cssForSPC: boolean = false;
  constructor(public componentConfigurationService: ComponentConfigurationService,
    private dynamicFormService: DynamicFormControlService,
    private TranslatePipeService:TranslatePipeService,
    private snackbar: SnackBarService,
    private externalService: ExternalService) {
    this.confForm = new UntypedFormGroup({
    });;
  }

  private onConfigSubmit() {
    return (this.confForm.valid) ? { isValid: true, data: this.confForm.value } : { isValid: false };
  }

  ngOnChanges(changes) {
    this.ctrl = [];
    this.controls = [];
    this.setConfigurationData();
  }

  getErrorMsg(q) {
    if (this.confForm.get('request')['controls'][0].get(q.key).errors) {
      return this.confForm.get('request')['controls'][0].get(q.key).errors.max ? 'value not in range' : q.label + ' is required';
    }
  }

  notifyConfChange(control, key, ev) {
    // check the value maxInstances must be instances - 99999
    this.onConfChange.emit();
    let idx = (control.key === 'maxInstances') ? 2 : this.controls[1].properties[0].findIndex(ctrl => ctrl.key === control.key);
    if (idx === -1) {
      idx = (control.key === 'instances') ? 2 : this.controls[0].properties[0].findIndex(ctrl => ctrl.key === control.key);
    }
    let newVal = parseInt(ev.target.value) || 0;
    if ((key === 'driver' || key === 'executor') && control.key === 'memory') {
      this.confForm.get('driver')['controls'][0].get('memory').setValidators([Validators.required, Validators.min(250)]);
      this.confForm.get('executor')['controls'][0].get('memory').setValidators([Validators.required, Validators.min(250)]);
      this.confForm.get('driver')['controls'][0].get('corelimit').setValue(newVal);
    }
    if (control.key === 'core' && key === 'driver') {
      this.confForm.get('driver')['controls'][0].get('core').setValidators([Validators.required, Validators.min(0.1)]);
      newVal = parseFloat(ev.target.value) || 0;
      if (ev.data == '.' && newVal === 0) {
        return;
      }
      if (newVal >= 0.1) {
        ev.target.value = newVal;
      }
    }
    if (key === 'executor' && control.key === 'maxInstances') {
      this.confForm.get('executor')['controls'][0].get(control.key).setValidators([Validators.min(1), Validators.required]);
      this.confForm.get('executor')['controls'][0].get(control.key).setValue(newVal);
      this.confForm.get('executor')['controls'][0].get(control.key).updateValueAndValidity();
      if (newVal >= 1) {
        const instanceIdx = this.controls[1].properties[0].findIndex(p => p.key === 'instances')
        this.controls[1].properties[0][instanceIdx].mask['isNumber']['range']['max'] = newVal;
        let lb = this.controls[1].properties[0][instanceIdx].label;
        this.controls[1].properties[0][instanceIdx].label = lb.slice(0, lb.lastIndexOf(' ')) + ' ' + newVal + ')';
        this.confForm.get('executor')['controls'][0].get('instances').setValidators([Validators.max(newVal), Validators.min(1), Validators.required]);
        this.confForm.get('executor')['controls'][0].get('instances').updateValueAndValidity();
      }
    }
    else if (key === 'limit' &&
      this.confForm.controls['request'].value[0][(control.key === 'maxInstances' ? 'instances' : control.key)] >= newVal) {
      switch (control.key) {
        case 'cpu':
          this.confForm.controls['request']['controls'][0].controls[control.key].setValue(100);
          break;
        case 'memory':
          this.confForm.controls['request']['controls'][0].controls[control.key].setValue(250);
          break;
        case 'maxInstances':
          this.confForm.controls['request']['controls'][0].controls['instances'].setValue(1);
          break;
      }
      // this.confForm.controls['request']['controls'][0].controls[control.key].setValue(newVal);
      this.controls[1].properties[0][idx].mask['isNumber']['range']['max'] = newVal;
      let lb = this.controls[1].properties[0][idx].label;
      this.controls[1].properties[0][idx].label = lb.slice(0, lb.lastIndexOf(' ')) + ' ' + newVal + ')';
      this.confForm.controls[key]['controls'][0].controls[control.key].setValue(newVal);
      // this.confForm.get('request')['controls'][0].get(control.key).setValidators(Validators.max(newVal));
      this.confForm.get('request')['controls'][0].get('memory').setValidators([Validators.max(newVal), Validators.min(250), Validators.required]);
      this.confForm.get('request')['controls'][0].get('cpu').setValidators([Validators.max(newVal), Validators.min(100), Validators.required]);
      this.confForm.get('request')['controls'][0].get((control.key === 'maxInstances' ? 'instances' : control.key)).updateValueAndValidity();
    } else if (key === 'limit') {
      if (this.controls[1].properties[0][idx].mask['isNumber']['range']['max'] !== newVal) {
        this.controls[1].properties[0][idx].mask['isNumber']['range']['max'] = newVal;
        let lb = this.controls[1].properties[0][idx].label;
        this.controls[1].properties[0][idx].label = lb.slice(0, lb.lastIndexOf(' ')) + ' ' + newVal + ')';
        this.confForm.get('request')['controls'][0].get('cpu').setValidators([Validators.max(newVal), Validators.min(100), Validators.required]);
        this.confForm.get('request')['controls'][0].get('memory').setValidators([Validators.max(newVal), Validators.min(250), Validators.required]);
      }
      this.confForm.controls[key]['controls'][0].controls[control.key].setValue(newVal);
      this.confForm.get('request')['controls'][0].get((control.key === 'maxInstances' ? 'instances' : control.key)).updateValueAndValidity();
    } else if (ev.target.value !== '') {
      this.confForm.controls[key]['controls'][0].controls[control.key].setValue(newVal);
    }
    const result = this.onConfigSubmit();
    this.sendConfigFormData.emit(result);
  }

  saveConfiguration() {
    switch (this.deploymentType) {
      case 'spark':
        this.configuration['driver'].core = this.confForm.value.driver[0].core;
        this.configuration['driver'].corelimit = this.confForm.value.driver[0].corelimit + 'm';
        this.configuration['driver'].memory = this.confForm.value.driver[0].memory + 'm';
        this.configuration['executor'].core = this.confForm.value.executor[0].core;
        this.configuration['executor'].instances = this.confForm.value.executor[0].instances;
        this.configuration['executor'].memory = this.confForm.value.executor[0].memory + 'm';
        this.configuration['executor'].maxInstances = this.confForm.value.executor[0].maxInstances;
        break;
      case 'nonspark':
        if ((this.confForm.value.request[0].memory > this.confForm.value.limit[0].memory) ||
          (this.confForm.value.request[0].cpu > this.confForm.value.limit[0].cpu)) {
          this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.request_value_out_of_range`), '', { type: 'error' });
          return false;
        }
        this.configuration['request'].memory = this.confForm.value.request[0].memory + 'Mi';
        this.configuration['request'].cpu = this.confForm.value.request[0].cpu + 'm';
        this.configuration['request'].instances = this.confForm.value.request[0].instances;
        this.configuration['limit'].memory = this.confForm.value.limit[0].memory + 'Mi';
        this.configuration['limit'].cpu = this.confForm.value.limit[0].cpu + 'm';
        this.configuration['limit'].maxInstances = this.confForm.value.limit[0].maxInstances;
        break;
    }
    if(this.excepoolData){
      this.componentConfig['executionDetails'] = {
        nodepool: { [this.excepoolData.key] : this.excepoolData.value }
      };
    }else{
      this.componentConfig['executionDetails'] = null
    }
    this.componentConfig['configuration'].confDetails[this.pipelineResources][this.compInvocationType][this.deploymentType] = this.configuration;
    this.componentConfigurationService.updateComponentConfig(this.componentConfig).subscribe(result => {
      if (result && result.data) {
        setTimeout(() => {
          this.snackbar.open(result.message, '', { type: 'success' });
        }, 2000);
      }
    });
    return true;
  }
  ngOnInit() {
    this.externalService.getNodePool().subscribe(res => {
      if (res) {
        this.nodePools = res
      }
    })

    // this.setConfigurationData();
  }

  setLimit(ctrl, minValue) {
    ctrl.mask = {
      "isNumber": {
        "isEnabled": true,
        "maxlength": 6,
        "range": {
          "min": minValue,
          "max": 100000
        }
      }
    };
  }

  setConfigurationData() {
    this.compInvocationType = this.component['data']['type']['invocationMethodType'] === 'scheduled' ? 'batch' : this.component['data']['type']['invocationMethodType'];
    this.deploymentType = this.component['data']['type']['deploymentType'] === 'spark' ? 'spark' : 'nonspark';
    this.controls = [];
    if (this.takeFromServiceStaticVariable) {
      const componentConfig = this.componentConfigurationService.getComponentConfigurationByUuID(this.component['id']);
      this.componentConfig = componentConfig;
      this.configuration = componentConfig.configuration.confDetails[this.pipelineResources][this.compInvocationType][this.deploymentType];
      this.configurationDataSwitch();
    } else {
      this.componentConfigurationService.getComponentConfig(this.component['id']).subscribe(result => {
        if (result.data && this.component['id'] === result.data.uiId) {
          this.componentConfig = result.data;
          this.configuration = result.data.configuration.confDetails[this.pipelineResources][this.compInvocationType][this.deploymentType];
          this.configurationDataSwitch();
        }
      }, error => {
        this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.save_Update_Pipeline_for_Configuration`) , '', { type: 'error' });
        this.showConfiguration = false;
      })
    }
  }

  configurationDataSwitch() {
    this.controls = []
    switch (this.deploymentType) {
      case 'spark':
        this.ctrl = [];
        Object.keys(this.configuration['driver']).forEach((conf, ind) => {
          let control = {
            "controlType": "textbox",
            "key": conf,
            "required": true,
            "hidden": conf === 'corelimit' ? true : false,
            "readOnly": conf === 'corelimit' ? true : false,
            "value": conf === 'corelimit' ? this.configuration['driver']['memory'] : this.configuration['driver'][conf],
            "order": ind + 2,
            "cssClass": "col-sm-3"
          };
          switch (conf) {
            case 'core': control['label'] = 'pipelineAllData.ConfigurationFormComponent.core_min'; break;
            case 'corelimit': control['label'] = 'pipelineAllData.ConfigurationFormComponent.memory_Limit';
              this.setLimit(control, 1);
              break;
            case 'memory': control['label'] = 'pipelineAllData.ConfigurationFormComponent.memory_min_250';
              this.setLimit(control, 0);
              break;
          }
          if (typeof (control.value) === 'string') {
            control.value = parseInt(control.value);
          }
          this.ctrl.push(new TextboxControl(control));
        });
        const driverIterableControl = {
          "controlType": "iterable",
          "key": "driver",
          "isIterable": true,
          "label": "pipelineAllData.sameNames.driver",
          "required": true,
          "isMulti": false,
          "properties": [this.ctrl],
          "order": 1,
          "cssClass": "col-sm-12"
        }
        this.controls.push(new IterableControl(driverIterableControl));
        this.ctrl = [];
        Object.keys(this.configuration['executor']).forEach((conf, ind) => {
          let control = {
            "controlType": "textbox",
            "key": conf,
            "required": true,
            "value": this.configuration['executor'][conf],
            "order": ind + 6,
            "cssClass": "col-sm-3"
          };
          switch (conf) {
            case 'core':
              this.setLimit(control, 1);
              control['label'] = 'pipelineAllData.ConfigurationFormComponent.core_min_1';
              break;
            case 'instances':
              control['label'] = `${this.TranslatePipeService.BDBtranslateService('pipelineAllData.ConfigurationFormComponent.instances_min_1_max')} ${parseInt(this.configuration['executor']['maxInstances'])})`;
              control['mask'] = {
                "isNumber": {
                  "isEnabled": true,
                  "maxlength": 6,
                  "range": {
                    "min": 1,
                    "max": parseInt(this.configuration['executor']['maxInstances'])
                  }
                }
              };
              break;
            case 'maxInstances':
              this.setLimit(control, 1);
              control['label'] = 'pipelineAllData.ConfigurationFormComponent.max_Instances_min_1';
              break;
            case 'memory':
              this.setLimit(control, 0);
              control['label'] = 'pipelineAllData.ConfigurationFormComponent.memory_min_250';
              break;
          }
          if (typeof (control.value) === 'string') {
            control.value = parseInt(control.value);
          }
          this.ctrl.push(new TextboxControl(control));
        });
        const executorIterableControl = {
          "controlType": "iterable",
          "key": "executor",
          "isIterable": true,
          "label": "pipelineAllData.ConfigurationFormComponent.executor",
          "required": true,
          "isMulti": false,
          "properties": [this.ctrl],
          "order": 4,
          "cssClass": "col-sm-12"
        }
        this.controls.push(new IterableControl(executorIterableControl));
        this.confForm = this.dynamicFormService.toFormGroup(this.controls);
        break;
      case 'nonspark':
        this.ctrl = [];
        ['cpu', 'memory', 'maxInstances'].forEach((conf, ind) => {
          const control = {
            "controlType": "textbox",
            "key": conf,
            "label": conf === 'cpu' ? 'pipelineAllData.ConfigurationFormComponent.CPU_min_100' : conf === 'memory' ? 'pipelineAllData.ConfigurationFormComponent.memory_min_250' : 'Max Instances(min 1)  ',
            "value": this.configuration['limit'][conf],
            "order": ind + 2,
            "required": true,
            "mask": {
              "isNumber": {
                "isEnabled": true,
                "maxlength": 6,
                "range": {
                  // "min": conf === 'cpu' ? 100 : 0,
                  "min": 0,
                  "max": 100000
                }
              }
            },
            "cssClass": "col-sm-3"
          };
          if (typeof (control.value) === 'string') {
            control.value = parseInt(control.value);
          }
          this.ctrl.push(new TextboxControl(control));
        });
        const limitIterableControl = {
          "controlType": "iterable",
          "key": "limit",
          "isIterable": true,
          "label": "pipelineAllData.FailureComponent.limit",
          "required": true,
          "isMulti": false,
          "properties": [this.ctrl],
          "order": 1,
          "cssClass": "col-sm-12"
        }
        this.controls.push(new IterableControl(limitIterableControl));
        this.ctrl = [];
        ['cpu', 'memory', 'instances'].forEach((conf, ind) => {
          let reqLbl = '';
          let min = 0;
          switch (conf) {
            case 'cpu': reqLbl = `${this.TranslatePipeService.BDBtranslateService('pipelineAllData.ConfigurationFormComponent.CPU_min_100_max')} ${parseInt(this.configuration['limit'][conf])})`
              min = 0;
              // min = 100;
              break;
            case 'instances': reqLbl = `${this.TranslatePipeService.BDBtranslateService('pipelineAllData.ConfigurationFormComponent.instances_min_1_max')} ${parseInt(this.configuration['limit']['maxInstances'])})`
              min = 0;
              break;
            case 'memory': reqLbl = `${this.TranslatePipeService.BDBtranslateService('pipelineAllData.ConfigurationFormComponent.memory_min_250_max')} ${parseInt(this.configuration['limit'][conf])})`;
              min = 0;
              break;
          }
          const control = {
            "controlType": "textbox",
            "key": conf,
            "label": reqLbl,
            "value": this.configuration['request'][conf],
            "order": ind + 5,
            "required": true,
            "mask": {
              "isNumber": {
                "isEnabled": true,
                "maxlength": 6,
                "range": {
                  "min": min,
                  "max": conf === 'instances' ? parseInt(this.configuration['limit']['maxInstances']) : parseInt(this.configuration['limit'][conf])
                }
              }
            },
            "cssClass": "col-sm-3"
          };
          if (typeof (control.value) === 'string') {
            control.value = parseInt(control.value);
          }
          this.ctrl.push(new TextboxControl(control));
        });
        const reqIterableControl = {
          "controlType": "iterable",
          "key": "request",
          "isIterable": true,
          "label": "pipelineAllData.CreateJobDialogComponent.request",
          "required": true,
          "isMulti": false,
          "properties": [this.ctrl],
          "order": 4,
          "cssClass": "col-sm-12"
        }
        this.controls.push(new IterableControl(reqIterableControl));
        this.confForm = this.dynamicFormService.toFormGroup(this.controls);
        this.controls[0].properties[0].forEach(pr => {
          switch (pr.key) {
            case 'memory':
              this.confForm.get('limit')['controls'][0].get(pr.key).setValidators(Validators.min(250));
              break;
            case 'maxInstances':
              this.confForm.get('limit')['controls'][0].get(pr.key).setValidators(Validators.min(1));
              break;
            case 'cpu':
              this.confForm.get('limit')['controls'][0].get(pr.key).setValidators(Validators.min(1));
              break;
          }
        });
        this.controls[1].properties[0].forEach(pr => {
          let maxVal = pr['mask']['isNumber']['range']['max'];
          let minVal = pr['mask']['isNumber']['range']['min'];
          this.confForm.get('request')['controls'][0].get(pr.key).setValidators([Validators.max(maxVal), Validators.min(minVal), Validators.required]);
          // if (pr.key === 'memory') {
          //   this.confForm.get('request')['controls'][0].get(pr.key).setValidators([Validators.min(250), Validators.required]);
          //   this.confForm.get('limit')['controls'][0].get(pr.key).setValidators(Validators.min(250));
          // }
          switch (pr.key) {
            case 'memory':
              this.confForm.get('request')['controls'][0].get(pr.key).setValidators([Validators.min(250), Validators.required]);
              this.confForm.get('limit')['controls'][0].get(pr.key).setValidators(Validators.min(250));
              break;
            case 'cpu':
              this.confForm.get('request')['controls'][0].get(pr.key).setValidators([Validators.min(100), Validators.required]);
              break;
            case 'instances':
              this.confForm.get('request')['controls'][0].get(pr.key).setValidators([Validators.min(1), Validators.required]);
              break;
          }
        })
        break;
    }
  }
}
