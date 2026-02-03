import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { JobBaseInfoService } from '../../../../service/job-base-info.service';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-form-job-baseinfo',
  templateUrl: './form-job-baseinfo.component.html',
  styleUrls: ['./form-job-baseinfo.component.css']
})
export class FormJobBaseinfoComponent implements OnInit, OnDestroy {
  private queryParams: any;
  loader: boolean;
  componentId: any;
  ports: UntypedFormArray;
  jobBaseInfoForm: UntypedFormGroup;
  sparkComponentForm: UntypedFormGroup;
  isChecked;
  viewMode: boolean = false;
  editMode: boolean = false;
  isCreate: boolean = true;
  paramsId: string
  currentJobBaseinfo: any = null;
  finalList = [];
  jobtypes = [
    { key: "Scala Spark", value: "pipelineAllData.matOption.scala_Spark" },
    { key: "PySpark", value: "pipelineAllData.matOption.pySpark" },
    { key: "Python", value: "pipelineAllData.matOption.python" },
    { key: "onDemand", value: "pipelineAllData.matOption.onDemand" },
    { key: "Script Executor", value: "pipelineAllData.matOption.script_Executor" },
  ]
  cdata: any;
  componentMetaData: {};
  isExposed = [
    {
      active: false,
      label: 'pipelineAllData.sameNames.false'
    }, {
      active: true,
      label: 'pipelineAllData.sameNames.true'
    },
  ];
  isSidenavOpen: boolean = false;
  contentMargin: number = 180;
  sidenavState: boolean;

  constructor(public snackbar: MatSnackBar,
    private route: ActivatedRoute,
    private fb: UntypedFormBuilder,
    private snackBarService: SnackBarService,
    private jobbaseinfoservice: JobBaseInfoService,
    private TranslatePipeService:TranslatePipeService,
    private router: Router, public dialog: MatDialog) {
    this.createComponentForm();
    this.createSparkComponentForm();
  }

  ngOnInit() {
    if (this.route.snapshot.routeConfig.path === 'view') {
      this.viewMode = true;
      this.editMode = false;
    } else if (this.route.snapshot.routeConfig.path === 'edit') {
      this.viewMode = false;
      this.editMode = true;
    }
    this.queryParams = this.route.queryParams
      .subscribe(params => {
        if (params.id) {
          this.paramsId = params.id
          this.isCreate = false;
          this.getJobBaseInfoById(params.id);
        } else {
          this.jobBaseInfoForm.reset();
          this.isCreate = true;
        }
      });
    this.jobBaseInfoForm.valueChanges.subscribe(val => {
      this.cdata = val;
    });
  }
  isExposedType() {
    const type = this.jobBaseInfoForm.value['isExposed'];
    if (type === false) {
      this.jobBaseInfoForm.removeControl('ports');
    }
    if (type === true) {
      this.jobBaseInfoForm.addControl('ports', new UntypedFormArray([this.createPortArray()]));
    }
  }
  onChangeDeploymentType() {
    const listb = [];
    const type = this.jobBaseInfoForm.value['deploymentType'];
    if (type === 'spark') {
      this.isExposed.forEach(el => {
        if (el.active === true) {
          listb.push(el.active);
        }
      });
      this.finalList = listb;
      this.jobBaseInfoForm.controls['isExposed'].setValue(true);
      this.jobBaseInfoForm.addControl('sparkComponentInfo', this.sparkComponentForm);
      this.sparkComponentForm.controls['mode'].setValue('Cluster');
    } else {
      this.jobBaseInfoForm.removeControl('ports');
      this.jobBaseInfoForm.removeControl('sparkComponentInfo');
    }
    this.isExposedType();

  }

  private setFormPorts() {
    const fa = <UntypedFormArray>this.jobBaseInfoForm.controls['ports'];
    const portCount = Object.keys(this.currentJobBaseinfo.ports).length;
    if (portCount > 0) {
      fa.removeAt(0);
    }
    for (const [k, v] of Object.entries(this.currentJobBaseinfo.ports)) {
      const x = {
        portName: k,
        portNumber: v
      };
      fa.push(this.fb.group(x));
    }
  }

  private getJobBaseInfoById(id: string) {
    if (id) {
      this.loader = true;
      this.jobbaseinfoservice.getJobBaseInfoById(id).subscribe(
        res => {
          this.currentJobBaseinfo = null;
          const response = (res && res.hasOwnProperty('success') && res['success']) ? res['data'] : [];
          if (response.jobBaseInfoId) {
            this.currentJobBaseinfo = response;
            this.jobBaseInfoForm.controls['jobBaseInfoId'].setValue(this.currentJobBaseinfo.jobBaseInfoId);
            this.jobBaseInfoForm.controls['jobType'].setValue(this.currentJobBaseinfo.jobType);
            this.jobBaseInfoForm.controls['deploymentType'].setValue(this.currentJobBaseinfo.deploymentType);
            this.jobBaseInfoForm.controls['name'].setValue(this.currentJobBaseinfo.name);
            this.jobBaseInfoForm.controls['imageName'].setValue(this.currentJobBaseinfo.imageName);
            this.jobBaseInfoForm.controls['version'].setValue(this.currentJobBaseinfo.version);
            this.jobBaseInfoForm.controls['isExposed'].setValue(this.currentJobBaseinfo.isExposed);
            if (response.deploymentType === 'spark') {
              this.onChangeDeploymentType();
              this.sparkComponentForm.controls['mainApplicationFile'].setValue(this.currentJobBaseinfo?.sparkComponentInfo?.mainApplicationFile);
              this.sparkComponentForm.controls['mainClass'].setValue(this.currentJobBaseinfo?.sparkComponentInfo?.mainClass);
              this.sparkComponentForm.controls['mode'].setValue(this.currentJobBaseinfo?.sparkComponentInfo?.mode);
              this.sparkComponentForm.controls['runTimeEnvType'].setValue(this.currentJobBaseinfo?.sparkComponentInfo?.runTimeEnvType);
            }
            if (response.isExposed) {
              this.isExposedType();
              this.setFormPorts();
            }
          } else {
            this.jobBaseInfoForm.reset();
          }
          this.loader = false;
        },
        error => {
          this.currentJobBaseinfo = null;
          this.loader = false;
        }
      );
    }
  }

  private createComponentForm() {
    this.jobBaseInfoForm = this.fb.group({
      jobBaseInfoId: [''],
      name: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      deploymentType: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      imageName: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      isExposed: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      version: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      jobType: [{ value: '', disabled: this.viewMode }, [Validators.required]],
    });
  }
  private createSparkComponentForm() {
    this.sparkComponentForm = this.fb.group({
      mainClass: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      mainApplicationFile: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      runTimeEnvType: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      mode: [{ value: '', disabled: this.viewMode }, [Validators.required]],
    });
  }

  private createPortArray(): UntypedFormGroup {
    return this.fb.group({
      portName: [{ value: '', disabled: this.viewMode }, [Validators.required]],
      portNumber: [{ value: '', disabled: this.viewMode }, [Validators.required]],
    });
  }

  onAddPorts() {
    this.ports = this.jobBaseInfoForm.get('ports') as UntypedFormArray;
    this.ports.push(this.createPortArray());
  }

  deletePort(id) {
    this.ports = this.jobBaseInfoForm.get('ports') as UntypedFormArray;
    if (this.ports.value.length > 1) {
      this.ports.removeAt(id);
    } else {
      this.ports.reset();
    }
  }

  getJobBaseInfoFormValue() {
    const formValue = this.jobBaseInfoForm.value;
    const portObj = {};
    if (formValue?.ports) {
      for (const [k, v] of Object.entries(formValue.ports)) {
        portObj[v['portName']] = +v['portNumber'];
      }
      formValue.ports = portObj;
    }
    return formValue;
  }

  saveAndUpdate() {
    if (this.jobBaseInfoForm.valid && !this.editMode && !this.viewMode) {
      this.jobBaseInfoForm.value.jobBaseInfoId = '';
      const jobBaseInfoFormValue = this.getJobBaseInfoFormValue();
      this.jobbaseinfoservice.createJobBaseInfo(jobBaseInfoFormValue).subscribe(result => {
        if (result.success) {
          this.snackBarService.open(result.message, '', { type: 'success' });
          this.jobBaseInfoForm.reset();
        } else {
          this.snackBarService.open(result.error, 'Try Again!', { type: 'error' });
        }
      }, error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
      });
    } else if (this.jobBaseInfoForm.valid && this.editMode) {
      const jobBaseInfoFormValue = this.getJobBaseInfoFormValue();
      this.jobbaseinfoservice.updateComponent(jobBaseInfoFormValue).subscribe(result => {
        if (result.success) {
          this.router.navigateByUrl(`settings/config/jobBaseInfo/view?id=${this.paramsId}`);
          this.snackBarService.open(result.message, '', { type: 'success' });
        } else {
          this.snackBarService.open(result.error, 'Try Again!', { type: 'error' });
        }
      }, error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
      })
    }
  }

  editJobBaseInfo() {
    this.router.navigateByUrl(`settings/config/jobBaseInfo/edit?id=${this.paramsId}`);
  }

  ngOnDestroy() {
    if (this.queryParams) { this.queryParams.unsubscribe(); }
  }
}
