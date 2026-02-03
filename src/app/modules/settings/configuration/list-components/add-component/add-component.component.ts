import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, Validators, UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComponentService } from '../../../../service/component.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { ComponentData } from '../../../../settings/model/component';
import { AppDialogComponent } from '../../../../settings/modal-dialog/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { CompActionService } from '../../../../../shared/service/comp-action.service';
import { Subscription } from 'rxjs';
import { Location } from '@angular/common';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-add-component',
  templateUrl: './add-component.component.html',
  styleUrls: ['./add-component.component.css']
})
export class AddComponentComponent implements OnInit, OnDestroy {
  private queryParams: any;
  componentId: any;
  portsArrayForm: UntypedFormArray;
  componentForm: UntypedFormGroup;
  isChecked;
  editableMode: boolean = false;
  viewMode: boolean = false;
  isCustomComponent: boolean = false;
  isCreate: boolean = true;
  currentComponent: any = null;
  finalList = [];
  cdata: any;
  componentMetaData: {};
  deploymentType : {key:string,value:string}[] = [ { key:'docker' , value:'pipelineAllData.AddComponentComponent.docker' }, { key:'spark',value:'pipelineAllData.AddComponentComponent.spark' }];
  // deploymentType  = ['docker', 'spark'];
  isExposed = [
    {
      active: 'false',
      label: 'False'
    }, {
      active: 'true',
      label: 'True'
    },
  ];
  private routeSubscription: Subscription;

  constructor(public snackbar: MatSnackBar,
    private route: ActivatedRoute,
    private fb: UntypedFormBuilder,
    private snackBarService: SnackBarService,
    private componentService: ComponentService,
    private compActionService: CompActionService,
    private location: Location,
    private router: Router, public dialog: MatDialog,
    private TranslatePipeService: TranslatePipeService) {
    this.createComponentForm();
  }

  ngOnInit() {
    this.queryParams = this.route.queryParams
      .subscribe(params => {
        if (params.id) {
          this.isCreate = false;
          this.editableMode = this.location.path().includes('edit');
          this.viewMode = !this.location.path().includes('edit');
          this.getComponentById(params.id);
        } else {
          this.isCustomComponent = true;
          this.componentForm.reset();
          this.isCreate = true;
          this.editableMode = false;
          this.viewMode = false;
        }
      });
    this.componentForm.valueChanges.subscribe(val => {
      this.cdata = val;
    });
    this.routeSubscription = this.compActionService.route.subscribe(data => {
      if (data && data.action && data.nav.id === 'component') {
        this.router.navigateByUrl(`settings/config/list-component/${data.action}`);
        this.compActionService.setData(null);
      }
    });
  }
  private sparkDeployment() {
    this.componentForm.addControl('mainClass', new UntypedFormControl('', Validators.required));
    this.componentForm.addControl('mainApplicationFile', new UntypedFormControl('', Validators.required));
    this.componentForm.addControl('runTimeEnvType', new UntypedFormControl('', Validators.required));
    this.componentForm.addControl('mode', new UntypedFormControl('', Validators.required));
    this.componentForm.controls['mode'].setValue('Cluster');

  }
  private dockerDeployment() {
    this.componentForm.removeControl('mainClass');
    this.componentForm.removeControl('mainApplicationFile');
    this.componentForm.removeControl('runTimeEnvType');
    this.componentForm.removeControl('mode');

  }
  isExposedType() {
    const type = this.componentForm.value['isExposed'];
    if (type === 'false') {
      this.componentForm.removeControl('portsArrayForm');
    }
    if (type === 'true') {
      this.componentForm.addControl('portsArrayForm', new UntypedFormArray([this.createPortArray()]));
    }
  }
  onChangeComponentType() {
    const type = this.componentForm.value['componentType'];
    if (type === 'system') {
      this.componentForm.removeControl('inEvents');
      this.componentForm.removeControl('outEvents');
    } else {
      this.componentForm.addControl('inEvents', new UntypedFormControl('', Validators.required));
      this.componentForm.addControl('outEvents', new UntypedFormControl('', Validators.required));
    }
  }
  onChangeDeploymentType() {
    const list = [];
    const listb = [];
    const type = this.componentForm.value['deploymentType'];
    if (type === 'docker') {
      this.isExposed.forEach(function (el, index) {
        list.push(el.active);
      });
      this.finalList = list;
      this.componentForm.controls['isExposed'].setValue('false');
      this.dockerDeployment();
    }
    if (type === 'spark') {
      this.isExposed.forEach(el => {
        if (el.active === 'true') {
          listb.push(el.active);
        }
      });
      this.finalList = listb;
      this.componentForm.controls['isExposed'].setValue('true');
      this.sparkDeployment();
    }
    this.isExposedType();

  }

  private setFormPorts() {
    const fa = <UntypedFormArray>this.componentForm.controls['portsArrayForm'];
    const portCount = Object.keys(this.currentComponent.ports).length;
    if (portCount > 0) {
      fa.removeAt(0);
    }
    for (const [k, v] of Object.entries(this.currentComponent.ports)) {
      const x = {
        portName: k.slice(1, -1),
        portNumber: v
      };
      fa.push(this.fb.group(x));
    }
  }

  private getComponentById(id: string) {
    if (id) {
      this.componentService.getComponentById(id).subscribe(
        res => {
          this.currentComponent = null;
          const response = (res && res.hasOwnProperty('success') && res['success']) ? res['data'] : [];
          if (response.componentId) {
            this.isCustomComponent = response.componentType == 'system' ? false : true;
            this.currentComponent = response;
            this.componentForm.controls['componentGroup'].setValue(this.currentComponent.componentGroup);
            this.componentForm.controls['componentType'].setValue(this.currentComponent.componentType);
            this.componentForm.controls['deploymentType'].setValue(this.currentComponent.deploymentType);
            this.componentForm.controls['name'].setValue(this.currentComponent.name);
            this.componentForm.controls['imageName'].setValue(this.currentComponent.imageName);
            this.componentForm.controls['version'].setValue(this.currentComponent.version);
            this.componentForm.controls['isExposed'].setValue(JSON.stringify(this.currentComponent.isExposed));

            if (response.deploymentType === 'spark') {
              this.onChangeDeploymentType();

              this.componentForm.controls['mainApplicationFile'].setValue(this.currentComponent.sparkComponentInfo.mainApplicationFile);
              this.componentForm.controls['mainClass'].setValue(this.currentComponent.sparkComponentInfo.mainClass);
              this.componentForm.controls['mode'].setValue(this.currentComponent.sparkComponentInfo.mode);
              this.componentForm.controls['runTimeEnvType'].setValue(this.currentComponent.sparkComponentInfo.runTimeEnvType);
            }
            if (response.componentType === 'custom') {
              this.onChangeComponentType();
              this.componentForm.controls['inEvents'].setValue(this.currentComponent.componentUIMetaData.connector.endpoint.in.toString());
              this.componentForm.controls['outEvents'].setValue(this.currentComponent.componentUIMetaData.connector.endpoint.out.toString());
            }
            if (response.isExposed) {
              this.isExposedType();
              this.setFormPorts();
            }

          } else {
            this.componentForm.reset();
          }
        },
        error => {
          this.currentComponent = null;
        }
      );
    }
  }

  createComponentNew() {
    this.isCreate = true;
    this.editableMode = false;
    this.viewMode = false;
    this.isCustomComponent = true;
    this.componentForm.reset();
    this.router.navigateByUrl('/settings/config/list-component/add');
  }

  private getAllPorts() {
    const ports = {};
    this.componentForm.value.portsArrayForm.forEach(el => {
      if (el.portName && el.portNumber) {
        ports[JSON.stringify(el.portName)] = +(el.portNumber);
      }
    });

    return ports;
  }
  callRequest(isCreate = true) {
    const body: ComponentData = this.requestBody(isCreate);
    const doOperation = isCreate ? 'createComponent' : 'updateComponent';
    this.savingComponent(body, doOperation);
  }

  private createComponentForm() {
    this.componentForm = this.fb.group({
      name: ['', [Validators.required]],
      deploymentType: [{ value: '', disabled: this.editableMode }, [Validators.required]],
      imageName: ['', [Validators.required]],
      isExposed: [{ value: '', disabled: this.editableMode }, [Validators.required]],
      version: ['', [Validators.required]],
      componentType: [{ value: '', disabled: this.editableMode }, [Validators.required]],
      componentGroup: [{ value: '', disabled: this.editableMode }, [Validators.required]],
      // portsArrayForm: this.fb.array([this.createPortArray()]),

    });
  }



  private createPortArray(): UntypedFormGroup {
    return this.fb.group({
      portName: ['', [Validators.required]],
      portNumber: ['', [Validators.required]],
    });
  }

  onAddPorts() {
    this.portsArrayForm = this.componentForm.get('portsArrayForm') as UntypedFormArray;
    this.portsArrayForm.push(this.createPortArray());
  }

  deletePort(id) {
    this.portsArrayForm = this.componentForm.get('portsArrayForm') as UntypedFormArray;
    if (this.portsArrayForm.value.length > 1) {
      this.portsArrayForm.removeAt(id);
    } else {
      this.portsArrayForm.reset();
    }
  }

  doOperation() {
    this.callRequest(this.isCreate);
  }


  deleteEditableComponent() {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete_Component`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_this_Component`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`)
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'DELETE') {
        this.componentService
          .deleteComponent(this.componentForm.value.componentId).
          subscribe(
            data => {
              this.snackBarService.open(data.message, '', { type: 'success' });
            });
        this.router.navigate(['/settings/config/list-component/list']);
      }
    });
  }
  private requestBody(isCreate): ComponentData {
    const body: ComponentData = {
      name: this.componentForm.value.name,
      deploymentType: this.componentForm.value.deploymentType,
      imageName: this.componentForm.value.imageName,
      version: this.componentForm.value.version,
      isExposed: JSON.parse(this.componentForm.value.isExposed),
      componentType: this.componentForm.value.componentType,
      componentGroup: this.componentForm.value.componentGroup,
    };

    if (body.isExposed) {
      body['ports'] = this.getAllPorts();
    }

    if (body.deploymentType === 'spark') {
      body['sparkComponentInfo'] = {
        mainClass: this.componentForm.value.mainClass,
        mainApplicationFile: this.componentForm.value.mainApplicationFile,
        runTimeEnvType: this.componentForm.value.runTimeEnvType,
        mode: this.componentForm.value.mode,

      };
    }
    if (this.componentForm.value.componentType === 'custom') {
      body['componentUIMetaData'] = {
        "connector": {
          "endpoint": {
            "in": parseInt(this.componentForm.value.inEvents),
            "out": parseInt(this.componentForm.value.outEvents)
          }
        },
        "properties": [{
          "controlType": "textbox",
          "key": "componentName",
          "label": "Component Name",
          "value": "",
          "required": true,
          "order": 1,
          "cssClass": "col-sm-12"
        }, {
          "controlType": "textareabox",
          "key": "componentData",
          "label": "Component Data",
          "value": "",
          "required": true,
          "order": 2,
          "cssClass": "col-sm-12"
        }],
        "icon": "assets/images/component-icons/customComponent.png"
      };
    } else {
      body['componentUIMetaData'] = body.componentUIMetaData ? this.currentComponent.componentUIMetaData : {};
    }

    if (!isCreate) {
      if (this.currentComponent && this.currentComponent != null && this.currentComponent.componentId) {
        body['componentId'] = this.currentComponent.componentId;
      }
    }

    return body;
  }

  savingComponent(body: ComponentData, type: string) {
    if (this.componentForm.valid) {
      this.componentService[type](body).subscribe(
        result => {
          if (result && result.hasOwnProperty('success')) {
            this.snackBarService.open(result.message, '', { type: 'success' });
            this.currentComponent = result.data;
            this.isCreate = false;
            this.router.navigateByUrl('/settings/config/list-component/list');
          } else {
            this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.error_Service_not_responding`), 'Try Again!');
          }
        }
      );
    }
  }


  ngOnDestroy() {
    if (this.queryParams) { this.queryParams.unsubscribe(); }
  }
}
