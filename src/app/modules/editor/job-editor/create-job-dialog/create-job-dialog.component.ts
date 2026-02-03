import { Component, ElementRef, HostListener, Inject, Optional, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { mergeMap, Observable } from 'rxjs';
import { JobsService } from '../../../../modules/service/jobs.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { JobWorkflowService } from '../../../../modules/service/job-workflow.service';
import { JobEditorService } from '../job-editor.service';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { JobBaseInfoService } from '../../../../modules/service/job-base-info.service';
import { CronOptions } from "cron-editor/cron-editor";
import { HelperService } from '../../../../../app/core/helper/helper.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { TimezoneData } from '../../../../shared/Json/timezone'
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { Base64Service } from '../../../../shared/service/base64.service';
import { MatOptionSelectionChange } from '@angular/material/core';
@Component({
  selector: 'app-create-job-dialog',
  templateUrl: './create-job-dialog.component.html',
  styleUrls: ['./create-job-dialog.component.css']
})
export class CreateJobDialogComponent {
  jobForm: FormGroup;
  nodeValue = {}
  nodeHeadValue = {}
  nodeWorkerValue: any[] = [];
  listBaseInfo: any[] = [];
  nodePools: any[] = [];
  jobSuccessList: any[] = [];
  jobFiledList: any[] = [];
  Jobs: string;
  options = {
    mode: 'application/json',
    indentUnit: 2,
    readOnly: false,
    indentWithTabs: true,
    inputStyle: 'textarea',
    smartIndent: true,
    lineNumbers: true,
    lineWrapping: true,
    foldGutter: true,
    autoCloseBrackets: true,
    matchBrackets: true,
    lint: false,
    extraKeys: { 'Ctrl-Space': 'autocomplete', 'Ctrl-/': 'toggleComment' },
    gutters: ['gutter', 'CodeMirror-linenumbers', 'CodeMirror-foldgutter', 'CodeMirror-lint-markers']
  }
  saveJob$: Observable<{}>;
  currentJob: any;
  enableLoader = false;
  editOrView: boolean;
  pythonJob: boolean = false;
  sparkJob: boolean = false;
  rayJob: boolean = false;
  successAlert: boolean = false;
  failureAlert: boolean = false;
  schedulAlertMsg: boolean = false;
  onDEmandAlertMsg: boolean = false;
  alertMetaSuccess: boolean = true
  alertMetadata: FormGroup;
  jobId: string;
  tasks: any[] = []
  data: any
  modeValue: string = ''
  matRemoval: boolean = true
  classPrimary: string = "biz-btn-primary"
  timeZoneSparkandPysparkValues: any[] = []
  timeZoneCurrentValue: string = '';
  timeZoneOffset: string = '';
  filterdSparkandPysparkTimeZone: string[] = [];
  // isMultitaskEnable : boolean = false
  @ViewChild('successSearchInput') successSearchInput: ElementRef;
  @ViewChild('failedSearchInput') failedSearchInput: ElementRef;
  currencyPolicyList = [
    { key: 'pipelineAllData.matOption.allow', value: 'Allow' }, { key: 'pipelineAllData.matOption.forbid', value: 'Forbid' }, { key: 'pipelineAllData.matOption.replace', value: "Replace" }
  ]
  currencyPolicyOndemandList = [
    { key: 'pipelineAllData.matOption.allow', value: 'Allow' }, { key: 'pipelineAllData.matOption.forbid', value: 'Forbid' }
  ]
  defaultDokerConfig: any;
  defaultRayConfig: any;
  defaultSparkConfig: any;
  cronExpression: string = '0/1 * 1/1 * ?';
  cronExpression1: string = '0 0/0 * 1/1 * ? *'
  cronOptions: CronOptions = {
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
    hideSeconds: true,
    removeSeconds: true,
    removeYears: true
  };

  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '10rem',
    minHeight: '5rem',
    translate: 'no',
    placeholder: 'Enter text here...',
    sanitize: false,
    defaultFontName: 'Arial',
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ],
  };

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

  constructor(private fb: FormBuilder,
    private base64service: Base64Service,
    public jobbaseinfoservice: JobBaseInfoService,
    private jobeditorservice: JobEditorService,
    private jobservice: JobsService,
    private workflowService: JobWorkflowService,
    private snackbarservice: SnackBarService,
    private helperService: HelperService,
    private router: Router,
    private route: ActivatedRoute,
    private TranslatePipeService: TranslatePipeService,
    @Optional() private dialogRef: MatDialogRef<CreateJobDialogComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data1: any) {
    this.timeZoneSparkandPysparkValues = TimezoneData
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues
  }

  createJob() {
    this.editOrView = false
    this.router.navigateByUrl("/createJob")
  }

  getNodes() {
    let data1 = {
      id: "",
      type: 166,
      status: 1,
      settings: ""
    }
    const data = {
      method: 'POST',
      data: data1,
      consumerName: "BIZVIZSETTINGS",
      serviceName: "getSettings",
      spacekey: sessionStorage.getItem('bvz_spacekey'),
      path: "/settings/getNodepools"
    };
    this.jobeditorservice.getNodePoles(data).subscribe((result) => {
      this.nodePools = result.nodepools.map(obj => ({
        key: Object.keys(obj)[0],
        value: Object.values(obj)[0]
      }));
    })
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params.id && params.mode) {
        this.jobId = params['id'];
        this.editOrView = true
        this.modeValue = params['mode']
        this.matRemoval = true
      } else if (this.data1 && this.data1.mode !== 'Create') {
        this.editOrView = true;
        this.jobId = this.data1.job;
        this.matRemoval = false
      } else {
        this.editOrView = false
      }
    });
    this.createForm();
    this.getNodes()
    this.getJobsList();
    this.getJobBaseInfo();
    if (this.editOrView) {
      this.setFormData();
    }
    this.getDefaultConfig()
    this.getAllTasks();
  }

  private getAllTasks() {
    this.jobeditorservice.getAllTasks().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.tasks = result.data;
        }
      },

    );
  }

  filterJob(event, type) {
    const filterValue = event.target.value
    if (type === 'success') {
      this.jobSuccessList = JSON.parse(this.Jobs)
      this.jobSuccessList = this.jobSuccessList.filter(list => {
        return list.jobDefinition.name.toLowerCase().includes(filterValue.trim().toLowerCase())
      })
    } else {
      this.jobFiledList = JSON.parse(this.Jobs)
      this.jobFiledList = this.jobFiledList.filter(list => {
        return list.jobDefinition.name.toLowerCase().includes(filterValue.trim().toLowerCase())
      })
    }
  }

  onRadioChangeSuccessFailure(event) {
    if (event.value === 'success') {
      this.jobForm.controls['triggerMetaData'].get('triggeredByJobOnFailure').setValue('');
    } else {
      this.jobForm.controls['triggerMetaData'].get('triggeredByJobOnSuccess').setValue('');
    }
  }

  searchInputChange() {
    this.jobSuccessList = JSON.parse(this.Jobs)
    this.jobFiledList = JSON.parse(this.Jobs)
    if (this.successSearchInput)
      this.successSearchInput.nativeElement.value = '';
    if (this.failedSearchInput)
      this.failedSearchInput.nativeElement.value = '';
  }

  onChangeCron() {
    this.jobForm.controls['triggerCron'].setValue(this.cronExpression)
  }

  timeZoneSearch(event: KeyboardEvent): void {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues.filter(data =>
      data.value.toLowerCase().includes(filterValue.toLowerCase())
    );
  }

  onChangeCron1() {
    this.jobForm.controls['triggerCron'].setValue(this.cronExpression1)
  }

  changeTimeZone() {
    this.jobForm.controls['timeZoneString'].setValue(this.timeZoneOffset)
    this.jobForm.controls['timeZone'].setValue(this.timeZoneCurrentValue)
  }

  timeZoneValueChange(event) {
    this.timeZoneOffset = event.value
    this.timeZoneSparkandPysparkValues.find((data) => {
      if (data.value === event.value) {
        this.timeZoneCurrentValue = data.offset
        let timeZoneValue = data.value
        this.jobForm.controls['timeZone'].setValue(this.timeZoneCurrentValue)
        this.jobForm.controls['timeZoneString'].setValue(this.timeZoneOffset)
      }
    })
  }

  cronValueChange1(event) {
    this.cronExpression1 = event.target.value
  }


  cronValueChange(event) {
    this.cronExpression = event.target.value
  }

  getDefaultConfig() {
    this.jobservice.getDefaultConfig().subscribe(result => {
      if (result.success && result.hasOwnProperty('data')) {
        this.defaultSparkConfig = result.data.confDetails.SparkConfig
        this.defaultDokerConfig = result.data.confDetails.DockerConfig
        this.defaultRayConfig = result.data.confDetails.RayConfig
        const sizKeys = Object.keys(this.defaultDokerConfig);
        for (const keys of sizKeys) {
          const dokerKeys = Object.keys(this.defaultDokerConfig[keys]);
          dokerKeys.forEach(k => {
            if (typeof this.defaultDokerConfig[keys][k] === 'string') {
              this.defaultDokerConfig[keys][k] = this.defaultDokerConfig[keys][k].replace(/[^0-9]/g, "")
            }
          })
        }
      }
    }, err => {
    })
  }

  setConfig(type: string) {
    if (type) {
      const config = this.jobForm.get('sparkConfig')
      config.patchValue(this.defaultSparkConfig[type])
    }
  }

  setRayConfig(index: number, type: string = 'low') {
    const workerGroup = this.workerArray.at(index);
    if (!workerGroup) return;
    const workerDefaults = this.defaultRayConfig[type]?.worker?.[0];
    const headDefaults = this.defaultRayConfig[type]?.head;
    if (!workerDefaults) return;
    workerGroup.patchValue({
      cpu: workerDefaults.cpu,
      memory: workerDefaults.memory,
      limitCpu: workerDefaults.limitCpu,
      limitMemory: workerDefaults.limitMemory,
      replicas: workerDefaults.replicas,
      minReplicas: workerDefaults.minReplicas,
      maxReplicas: workerDefaults.maxReplicas
    });
    if (index === 0) {
      const headGroup = this.jobForm.get('rayConfig.head') as FormGroup;
      if (headGroup && headDefaults) {
        headGroup.patchValue({
          cpu: headDefaults.cpu,
          memory: headDefaults.memory,
          limitCpu: headDefaults.limitCpu,
          limitMemory: headDefaults.limitMemory
        });
      }
    }
  }

  setDockerConfig(type: string) {
    if (type) {
      const config = this.jobForm.get('dockerConfig');
      config.patchValue(this.defaultDokerConfig[type]);
      this.keyUpInput('memoryLimit');
      this.keyUpInput('cpuLimit');
    }
  }

  calltheData(data: any) {
    if (data.alertMetadata) {
      this.successAlert = data.alertMetadata?.success;
      this.failureAlert = data.alertMetadata?.failure;
      this.alertSuccessAndFailure({ checked: this.successAlert }, 'success');
      this.alertSuccessAndFailure({ checked: this.failureAlert }, 'failure');
      this.changeChannelInfo({ value: data.alertMetadata?.success?.channel }, 'success')
      this.changeChannelInfo({ value: data.alertMetadata?.failure?.channel }, 'failure')
    }
  }

  goBacktoListPage() {
    this.router.navigateByUrl('/jobs')
  }


  setFormData() {
    if (this.jobId) {
      this.enableLoader = true;
      this.jobservice.getJobById(this.jobId).subscribe(result => {
        if (result.success && result.data) {
          const data = result.data
          this.calltheData(data)
          this.currentJob = data
          // this.onMultitaskChanges(data.isMultipleTask)
          if (data.alertMetadata) {
            if (data?.alertMetadata?.failure?.emailMessage) {
              data.alertMetadata.failure.emailMessage = this.base64service.decode(data?.alertMetadata?.failure?.emailMessage)
            } if (data?.alertMetadata?.success?.emailMessage) {
              data.alertMetadata.success.emailMessage = this.base64service.decode(data?.alertMetadata?.success?.emailMessage)
            }
            this.successAlert = data.alertMetadata?.success;
            this.failureAlert = data.alertMetadata?.failure;
            this.alertSuccessAndFailure({ checked: this.successAlert }, 'success');
            this.alertSuccessAndFailure({ checked: this.failureAlert }, 'failure');
            this.changeChannelInfo({ value: data.alertMetadata?.success?.channel }, 'success')
            this.changeChannelInfo({ value: data.alertMetadata?.failure?.channel }, 'failure')
          }
          if (data.dockerConfig) {
            for (const key of Object.keys(data.dockerConfig)) {
              if (typeof data.dockerConfig[key] === 'string' && key !== 'confType')
                data.dockerConfig[key] = data.dockerConfig[key].replace(/[^0-9]/g, "");
            }
          }
          this.changeJobBaseInfo(data.jobsBaseInfoId);
          if (data?.rayConfig) {
            this.patchRayConfigForEdit(data?.rayConfig);
          }
          this.onDemandChanges(data.isOnDemand)
          this.jobForm.patchValue(data)
          if (data.isScheduled) {
            this.cronExpression = data.triggerCron
            this.cronExpression1 = data.triggerCron
            this.timeZoneCurrentValue = data.timeZone
            this.timeZoneOffset = data.timeZoneString
            const lastChar = this.cronExpression.charAt(this.cronExpression.length - 1);
            this.cronExpression = lastChar === '*' ? this.cronExpression.slice(0, -1) + '?' : this.cronExpression;
            this.isScheduledChange();
            this.onChangeCron1()
            this.changeTimeZone()
          }
          this.enableLoader = false;
          if (this.data1?.mode === 'View' || this.modeValue === 'View') {
            this.jobForm.disable();
            this.options.readOnly = true;
          }
          if (data.triggerMetaData.triggeredByJobOnSuccess) {
            this.jobForm.controls['triggerMetaData'].get('isSuccessFailure').setValue('success');
          } else if (data.triggerMetaData.triggeredByJobOnFailure) {
            this.jobForm.controls['triggerMetaData'].get('isSuccessFailure').setValue('failure');
          }
          if (data?.executionDetails?.nodepool) {
            const key = Object?.keys(data?.executionDetails?.nodepool)[0];
            this.jobForm.controls["nodepool"]?.setValue(data.executionDetails.nodepool[key])
          }
        }
      }, err => {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        this.enableLoader = false;
      })
    }
  }

  firstCharValid() {
    return (control: AbstractControl) => {
      const value = control.value.toLowerCase();
      if (value)
        if (value[0] < 'a' || value[0] > 'z') {
          return { invalidFirstChar: { value: control.value } }
        }
      return null;
    }
  }

  invalidName() {
    return (control: AbstractControl) => {
      const value = control.value.toLowerCase();
      for (let char of value) {
        if ((char < 'a' || char > 'z') && (char < '0' || char > '9') && (char !== ' ') && (char !== '_')) {
          return { invalidName: { value: control.value } }
        }
      }
      return null;
    }
  }
  createForm() {
    this.jobForm = this.fb.group({
      jobId: [''],
      jobsBaseInfoId: ['', Validators.required],
      isScheduled: [false, Validators.required],
      spaceKey: [''],
      createdBy: [''],
      updatedBy: [''],
      jobDefinition: this.fb.group({
        name: ['', [Validators.required, Validators.maxLength(30), this.firstCharValid(), this.invalidName()]],
        desc: [''],
      }),
      triggerMetaData: this.fb.group({
        isSuccessFailure: [''],
        triggeredByJobOnSuccess: [''],
        triggeredByJobOnFailure: ['']
      }),
      containerImageName: [''],
      containerImageVersion: [''],
      mainApplicationFile: [''],
      alertMetadata: [{}],
      instanceCount: [0],
      nodepool: ['']
    })
  }

  isScheduledChange() {
    if (this.jobForm.value.isScheduled) {
      this.jobForm.addControl('concurrencyPolicy', new FormControl(this.currentJob?.concurrencyPolicy ? this.currentJob?.concurrencyPolicy : 'Forbid', [Validators.required]))
      this.jobForm.addControl('triggerCron', new FormControl(this.cronExpression1, [Validators.required]))
      this.jobForm.addControl('timeZoneString', new FormControl(this.timeZoneOffset))
      this.jobForm.addControl('timeZone', new FormControl(this.timeZoneCurrentValue, [Validators.required]))
      this.schedulAlertMsg = true;
    } else {
      this.jobForm.removeControl('concurrencyPolicy')
      this.jobForm.removeControl('triggerCron')
      this.jobForm.removeControl('timeZone')
      this.jobForm.removeControl('timeZoneString')
      this.schedulAlertMsg = false;
    }
  }

  countChar(str, countChar) {
    let count = 0;
    for (let c of str) {
      if (c === countChar) {
        count++;
      }
    }
    return count;
  }

  keyUpInput(control) {
    if (control === 'cpuLimit') {
      const cpuLim = this.jobForm.get('dockerConfig.cpuLimit').value
      this.jobForm.get('dockerConfig')['controls']['cpuRequest'].setValidators([Validators.min(100), Validators.max(Number(cpuLim))]);
      this.jobForm.get('dockerConfig')['controls']['cpuRequest'].updateValueAndValidity();
    }
    if (control === 'memoryLimit') {
      const cpuLim = this.jobForm.get('dockerConfig.memoryLimit').value
      this.jobForm.get('dockerConfig')['controls']['memoryRequest'].setValidators([Validators.min(250), Validators.max(Number(cpuLim))]);
      this.jobForm.get('dockerConfig')['controls']['memoryRequest'].updateValueAndValidity();
    }
  }

  notifyChange(event) {
    const char = event.data;
    if (!char) return;
    let invalidKeyStrokeFlag = true;
    if ((char >= '0' && char <= '9') || char === '.') {
      invalidKeyStrokeFlag = false;
      if (char === '.') {
        const value = event.target.value;
        if (value.slice(-1) === '.' && value.slice(-2, -1) === '.') {
          invalidKeyStrokeFlag = true;
        } else if (this.countChar(value, '.') > 1) {
          invalidKeyStrokeFlag = true;
        }
      }
    }
    if (invalidKeyStrokeFlag) {
      event.target.value = event.target.value.slice(0, -1);
    }
  }

  getJobBaseInfo() {
    this.jobbaseinfoservice.getAllJobBaseInfo().subscribe(result => {
      if (result?.success) {
        this.listBaseInfo = result?.data ? result?.data : [];
        if (this.listBaseInfo.length === 1) {
          this.jobForm.patchValue({
            jobsBaseInfoId: this.listBaseInfo[0].jobBaseInfoId
          })
          this.changeJobBaseInfo(this.listBaseInfo[0].jobBaseInfoId)
        }
      } else {
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
    })
  }

  // onMultitaskChanges(taskValue){
  //   if(taskValue){
  //    this.isMultitaskEnable = true
  //    this.jobForm.removeControl('dockerConfig');
  //    this.jobForm.removeControl('isOnDemand');
  //   }else{
  //     this.isMultitaskEnable = false
  //     this.jobForm.addControl('isOnDemand', this.fb.control(false));
  //     this.jobForm.addControl('dockerConfig', this.fb.group({
  //       confType: ['low', [Validators.required]],
  //       cpuLimit: ['', [Validators.required, Validators.min(100)]],
  //       cpuRequest: ['', [Validators.required, Validators.min(100)]],
  //       instances: ['', [Validators.required, Validators.min(1)]],
  //       memoryLimit: ['', [Validators.required, Validators.min(250)]],
  //       memoryRequest: ['', [Validators.required, Validators.min(250)]]
  //     }))
  //     this.setDockerConfig('low')
  //   }
  // }

  onDemandChanges(ev) {
    if (ev) {
      const payloadControl = this.fb.control('');
      const payloadControl1 = this.fb.control(1);
      this.jobForm.addControl('payload', payloadControl);
      this.jobForm.addControl('batchSize', payloadControl1);
      this.jobForm.controls.isScheduled.setValue(false);
      this.isScheduledChange();
      const policy = this.currentJob?.concurrencyPolicy;
      const value = policy && policy !== 'Replace' ? policy : 'Forbid';
      this.jobForm.addControl('concurrencyPolicy', new FormControl(value, [Validators.required]));
      this.onDEmandAlertMsg = true;
    } else if (this.jobForm.get('payload')) {
      this.jobForm.removeControl('payload')
      this.jobForm.removeControl('concurrencyPolicy')
      this.onDEmandAlertMsg = false;
    } else if (this.jobForm.get('payload')) {
      this.jobForm.removeControl('batchSize')
    }
  }

  changeNodePool(value) {
    const foundObject = this.nodePools.find(item => item.value === value.value);
    this.nodeValue = {}
    const transformedObject = { [foundObject.key]: foundObject.value };
    this.nodeValue = transformedObject
  }

  changeNodeWorkerPool(value: any, index: number) {
    const foundObject = this.nodePools.find(item => item.value === value.value);
    if (foundObject) {
      this.nodeWorkerValue[index] = {
        [foundObject.key]: foundObject.value
      };
    }
  }

  changeNodeHeadPool(value) {
    const foundObject = this.nodePools.find(item => item.value === value.value);
    this.nodeHeadValue = {}
    const transformedObject = { [foundObject.key]: foundObject.value };
    this.nodeHeadValue = transformedObject
  }

  createWorkerGroup() {
    return this.fb.group({
      cpu: ['', [Validators.required, Validators.min(0.1)]],
      memory: ['', Validators.required],
      limitCpu: ['', [Validators.required, Validators.min(0.1)]],
      limitMemory: ['', Validators.required],
      replicas: ['', [Validators.required, Validators.min(1)]],
      minReplicas: ['', [Validators.required, Validators.min(1)]],
      maxReplicas: ['', [Validators.required, Validators.min(1)]],
      nodepool: ['']
    });
  }

  patchRayConfigForEdit(rayConfig: any) {
    if (!rayConfig) return;
    const headGroup = this.jobForm.get('rayConfig.head') as FormGroup;
    const nodepoolHeadValue: string = rayConfig.head?.executionDetails?.nodepool ? (Object.values(rayConfig.head?.executionDetails?.nodepool)[0] as string) : '';
    headGroup.patchValue({
      cpu: rayConfig.head.cpu,
      memory: rayConfig.head.memory,
      limitCpu: rayConfig.head.limitCpu,
      limitMemory: rayConfig.head.limitMemory,
      nodepool: nodepoolHeadValue || ''
    });
    const workerArray = this.jobForm.get('rayConfig.worker') as FormArray;
    workerArray.clear();
    rayConfig.worker.forEach((worker: any) => {
      const workerGroup = this.createWorkerGroup();
      const nodepoolWorkerValue: string = worker?.executionDetails?.nodepool ? (Object.values(worker.executionDetails.nodepool)[0] as string) : '';
      workerGroup.patchValue({
        cpu: worker.cpu,
        memory: worker.memory,
        limitCpu: worker.limitCpu,
        limitMemory: worker.limitMemory,
        replicas: worker.replicas,
        minReplicas: worker.minReplicas,
        maxReplicas: worker.maxReplicas,
        nodepool: nodepoolWorkerValue
      });
      workerArray.push(workerGroup);
    });
  }


  get workerArray() {
    return this.jobForm.get('rayConfig.worker') as FormArray;
  }

  addWorker() {
    const index = this.workerArray.length;
    this.workerArray.push(this.createWorkerGroup());
    this.setRayConfig(index);
  }

  removeWorker(index: number) {
    this.workerArray.removeAt(index);
  }

  applyRayDynamicMaxValidators() {
    const rayConfig = this.jobForm.get('rayConfig') as FormGroup;
    if (!rayConfig) return;

    const head = rayConfig.get('head') as FormGroup;
    const headLimitCpu = Number(this.editOrView ? this.currentJob?.rayConfig?.head?.limitCpu : head?.value?.limitCpu);
    const headLimitMemory = (this.editOrView ? this.currentJob?.rayConfig?.head?.limitMemory : head?.value?.limitMemory);
    head.get('cpu')?.addValidators(Validators.max(headLimitCpu));
    head.get('memory')?.addValidators(Validators.max(headLimitMemory));
    head.get('cpu')?.updateValueAndValidity();
    head.get('memory')?.updateValueAndValidity();

    const workerArray = rayConfig.get('worker') as FormArray;
    workerArray.controls.forEach((workerGroup: AbstractControl, index: number) => {
      const worker = workerGroup as FormGroup;
      const workerLimitCpu = Number(this.editOrView ? this.currentJob?.rayConfig?.worker?.[index]?.limitCpu : worker?.value?.limitCpu);
      const workerLimitMemory = (this.editOrView ? this.currentJob?.rayConfig?.worker?.[index]?.limitMemory : worker?.value?.limitMemory);
      worker.get('cpu')?.addValidators(Validators.max(workerLimitCpu));
      worker.get('memory')?.addValidators(Validators.max(workerLimitMemory));
      worker.get('cpu')?.updateValueAndValidity();
      worker.get('memory')?.updateValueAndValidity();
    });
  }



  changeJobBaseInfo(jobInfoId) {
    this.alertMetaSuccess = false
    if (this.jobForm.value.isOnDemand) {
      this.jobForm.controls['isOnDemand'].setValue(false)
    }
    //  if (this.jobForm.contains('isMultipleTask')) {
    //   this.jobForm.get('isMultipleTask')?.setValue(this.currentJob?.isMultipleTask ?? false);
    //   this.isMultitaskEnable = false
    // } else {
    //   this.jobForm.addControl('isMultipleTask', this.fb.control(this.currentJob?.isMultipleTask ?? false));
    // }
    const baseInfo = this.listBaseInfo.find(b => b.jobBaseInfoId.toString() === jobInfoId.toString());
    this.onDemandChanges(false);
    if (baseInfo && !this.editOrView) {
      this.jobForm.controls['containerImageName'].setValue(baseInfo.imageName);
      this.jobForm.controls['containerImageVersion'].setValue(baseInfo.version);
    }
    if (jobInfoId === 'jobBaseInfo_16812925520744926' || jobInfoId === 'jobBaseInfo_17077216047007367') {
      this.jobForm.addControl('dockerConfig', this.fb.group({
        confType: ['low', [Validators.required]],
        cpuLimit: ['', [Validators.required, Validators.min(100)]],
        cpuRequest: ['', [Validators.required, Validators.min(100)]],
        instances: ['', [Validators.required, Validators.min(1)]],
        memoryLimit: ['', [Validators.required, Validators.min(250)]],
        memoryRequest: ['', [Validators.required, Validators.min(250)]]
      }))
      if (jobInfoId === 'jobBaseInfo_16812925520744926') {
        this.jobForm.addControl('isOnDemand', this.fb.control(false));
        // this.jobForm.addControl('isMultipleTask', this.fb.control(false));
      }
      this.jobForm.removeControl('sparkConfig');
      this.jobForm.removeControl('rayConfig');
      this.pythonJob = true;
      this.sparkJob = false;
      this.rayJob = false
      if (!this.editOrView) {
        this.setDockerConfig('low')
      }
    } else if (jobInfoId === 'jobBaseInfo_17100276944578291') {
      this.jobForm.addControl('rayConfig', this.fb.group({
        confType: ['low', [Validators.required]],
        head: this.fb.group({
          cpu: ['', [Validators.required, Validators.min(0.1)]],
          memory: ['', Validators.required],
          limitCpu: ['', [Validators.required, Validators.min(0.1)]],
          limitMemory: ['', Validators.required],
          nodepool: ['']
        }),
        worker: this.fb.array([
          this.createWorkerGroup()
        ])
      }));
      this.jobForm.removeControl('sparkConfig');
      this.jobForm.removeControl('dockerConfig');
      this.pythonJob = false;
      this.rayJob = true
      this.sparkJob = false;
      if (!this.editOrView) {
        this.setRayConfig(0)
      }
    } else {
      this.jobForm.addControl('sparkConfig', this.fb.group({
        confType: ['low', [Validators.required]],
        driverCpu: ['', [Validators.required, Validators.min(0.1)]],
        driverMemory: ['', [Validators.required, Validators.min(512)]],
        executorCpu: ['', [Validators.required, Validators.min(1)]],
        executorMemory: ['', [Validators.required, Validators.min(512)]],
        numExecutors: ['', [Validators.required, Validators.min(1)]]
      }))
      if (jobInfoId === 'jobBaseInfo_16782812567607773') {
        this.jobForm.addControl('isOnDemand', this.fb.control(false));
      } else {
        this.jobForm.removeControl('isOnDemand');
      }
      this.jobForm.removeControl('dockerConfig');
      this.jobForm.removeControl('rayConfig');
      this.sparkJob = true;
      this.pythonJob = false;
      this.rayJob = false
      if (!this.editOrView) {
        this.setConfig('low')
        this.jobForm.controls['mainApplicationFile'].setValue(baseInfo.sparkComponentInfo.mainApplicationFile);
      }
    }
    // if (this.jobForm.value.dockerConfig && !this.jobForm.value.isMultipleTask) {
    if (this.jobForm.value.dockerConfig) {
      this.jobForm.get('dockerConfig')['controls']['cpuRequest'].addValidators(Validators.max(Number(this.editOrView ? this.currentJob.dockerConfig.cpuLimit : this.jobForm.value.dockerConfig.cpuLimit)))
      this.jobForm.get('dockerConfig')['controls']['memoryRequest'].addValidators(Validators.max(Number(this.editOrView ? this.currentJob.dockerConfig.memoryLimit : this.jobForm.value.dockerConfig.memoryLimit)))
    }
    if (this.jobForm.value.rayConfig) {
      this.applyRayDynamicMaxValidators();
    }
  }

  alertSuccessAndFailure(event, type) {
    this.successAlert = type === 'success' ? event.checked : this.successAlert;
    this.failureAlert = type === 'failure' ? event.checked : this.failureAlert;
    let alertMetadata = this.jobForm.get('alertMetadata') as FormGroup;
    if (!(alertMetadata instanceof FormGroup)) {
      alertMetadata = this.fb.group({});
      this.jobForm.setControl('alertMetadata', alertMetadata);
    }
    if (this.successAlert && !alertMetadata.get(type) || this.failureAlert && !alertMetadata.get(type)) {
      alertMetadata.addControl(type, this.fb.group({
        channel: [],
        webhookurl: []
      }))
    }
    else if ((!this.successAlert && type === 'success' && alertMetadata.get(type)) ||
      (!this.failureAlert && type === 'failure' && alertMetadata.get(type))) {
      alertMetadata.removeControl(type);
    }
  }

  changeChannelInfo(event, type) {
    let alertMetadata = this.jobForm.get(`alertMetadata.${type}`) as FormGroup;
    if (event.value === 'slack') {
      const attachmentsArray = this.fb.array([
        this.createAttachment()
      ]);
      alertMetadata.addControl('attachments', attachmentsArray);
      alertMetadata.removeControl('messageType');
      alertMetadata.removeControl('themeColor');
      alertMetadata.removeControl('sections');
      alertMetadata.removeControl('emailReceivers');
      alertMetadata.removeControl('emailSubject');
      alertMetadata.removeControl('emailMessage');

    }
    else if (event.value === 'teams') {
      const sections = this.fb.array([
        this.createSection()
      ]);
      alertMetadata.addControl('messageType', this.fb.control({ value: 'Message Card', disabled: true }))
      alertMetadata.addControl('themeColor', this.fb.control(''))
      alertMetadata.addControl('sections', sections);
      alertMetadata.removeControl('attachments');
      alertMetadata.removeControl('emailReceivers');
      alertMetadata.removeControl('emailSubject');
      alertMetadata.removeControl('emailMessage');
    } else if (event.value === 'email') {
      alertMetadata.addControl('emailReceivers', this.fb.control(''))
      alertMetadata.addControl('emailSubject', this.fb.control(''))
      alertMetadata.addControl('emailMessage', this.fb.control(''))
      alertMetadata.removeControl('attachments');
      alertMetadata.removeControl('messageType');
      alertMetadata.removeControl('themeColor');
      alertMetadata.removeControl('sections');
    }
  }
  createSection() {
    return this.fb.group({
      activitySubtitle: [''],
      activityTitle: [''],
      text: [''],
    });
  }
  createAttachment() {
    return this.fb.group({
      color: [''],
      title: [''], text: [''],
      footer_icon: [''],
      footer: [''],
    })
  }

  private getWorkflowJson(pipelineId: string) {
    return {
      jobId: pipelineId,
      spaceKey: sessionStorage.getItem('bvz_spacekey'),
      workFlowJson: this.jobeditorservice.getWorkflowJson()
    };
  }

  createPipeline() {
    const formValue = this.jobForm.getRawValue();
    formValue.executionDetails = Object.keys(this.nodeValue).length !== 0 ? {} : null;
    if (formValue?.rayConfig) {
      formValue.rayConfig.head.executionDetails = Object.keys(this.nodeHeadValue).length !== 0 ? {} : null;
    }
    if (formValue?.rayConfig?.worker?.length) {
      formValue.rayConfig.worker.forEach((worker, index) => {
        const selectedNode =
          this.nodeWorkerValue?.[index] ?? worker?.nodepool ?? null;
        let nodepoolObject: any = null;
        if (typeof selectedNode === 'object' && selectedNode !== null) {
          const key = Object.keys(selectedNode)[0];
          nodepoolObject = {
            [key]: selectedNode[key]
          };
        }
        else if (typeof selectedNode === 'string') {
          const matchedNode = this.nodePools.find(p => p.value === selectedNode);
          if (matchedNode) {
            nodepoolObject = {
              [matchedNode.key]: matchedNode.value
            };
          }
        }
        if (nodepoolObject) {
          worker.executionDetails = {
            nodepool: nodepoolObject
          };
        }
      });
    }
    delete formValue.triggerMetaData.isSuccessFailure;
    if (formValue.isScheduled) {
      formValue.triggerMetaData.triggeredByJobOnSuccess = ''
      formValue.triggerMetaData.triggeredByJobOnFailure = ''
    }
    if (formValue.dockerConfig) {
      for (const key of Object.keys(formValue.dockerConfig)) {
        if (key === 'cpuLimit' || key === 'cpuRequest') {
          formValue.dockerConfig[key] = formValue.dockerConfig[key] + 'm'
        } else if (key === 'memoryLimit' || key === 'memoryRequest') {
          formValue.dockerConfig[key] = formValue.dockerConfig[key] + 'Mi'
        } else if (key === 'memory' || key === 'limitMemory') {
          formValue.rayConfig[key] = formValue.rayConfig[key] + 'Gi'
        }
      }
    }
    formValue.updatedBy = sessionStorage.getItem('bvz_userid');
    if (formValue?.alertMetadata?.failure?.emailMessage)
      formValue.alertMetadata.failure.emailMessage = this.base64service.encode(formValue.alertMetadata.failure.emailMessage)
    if (formValue?.alertMetadata?.success?.emailMessage)
      formValue.alertMetadata.success.emailMessage = this.base64service.encode(formValue.alertMetadata.success.emailMessage)
    if (Object.keys(this.nodeValue).length !== 0) {
      formValue.executionDetails.nodepool = this.nodeValue ?? ""
    }
    if (Object.keys(this.nodeHeadValue).length !== 0) {
      formValue.rayConfig.head.executionDetails.nodepool = this.nodeHeadValue ?? ""
    }
    // if (Object.keys(this.nodeWorkerValue).length !== 0) {
    //   formValue.rayConfig.worker[0].executionDetails.nodepool = this.nodeWorkerValue ?? ""
    // }
    // if (formValue?.rayConfig?.head) {
    //   delete formValue?.rayConfig?.head?.nodepool
    // }
    // if (formValue?.rayConfig?.worker) {
    //   delete formValue?.rayConfig?.worker[0]?.nodepool
    // }
    this.enableLoader = true;
    if (this.editOrView) {
      this.jobservice.updateJob(formValue).subscribe(result => {
        if (result.success) {
          if (!this.matRemoval) {
            this.dialogRef.close({ edit: true });
          } else {
            this.snackbarservice.open(result.message, '', { type: 'success' })
            this.router.navigateByUrl(`/jobs`)
          }
        } else {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
        this.enableLoader = false;
      }, err => {
        this.enableLoader = false;
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      })
    } else {
      formValue.tasks = [];
      formValue.createdBy = sessionStorage.getItem('bvz_userid');
      formValue.spaceKey = sessionStorage.getItem('bvz_spacekey');
      const UiId = this.helperService.getUniqueId();
      this.saveJob$ = this.jobservice.createJob(formValue).pipe(
        mergeMap((response: Object) => {
          this.currentJob = response;
          sessionStorage.setItem('currentJob', JSON.stringify(response['data']));
          let UiWorkflow = {
            operators: {},
            links: {},
            operatorTypes: {}
          };
          const workflow = this.getWorkflowJson(response['data']['jobId']);
          // if (formValue.jobsBaseInfoId !== 'jobBaseInfo_16717008130934126' && !formValue.isMultipleTask) {
          if (formValue.jobsBaseInfoId !== 'jobBaseInfo_16717008130934126') {
            const taskId = formValue.jobsBaseInfoId === 'jobBaseInfo_17077216047007367' ? 'task_17077248286398152' : 'task_16783408734227114'
            const task = this.tasks.find(t => t.taskId === taskId);
            task.UiId = UiId
            if (formValue.jobsBaseInfoId == 'jobBaseInfo_17100276944578291') {
              task.name = `Ray`;
              task.taskUIMetaData.icon = 'assets/images/task-icons/ray.svg';
            }
            if (formValue.jobsBaseInfoId == 'jobBaseInfo_16812925520744926') {
              task.name = `Python${formValue.isOnDemand ? '(OnDemand)' : ''}`;
              task.taskUIMetaData.icon = 'assets/images/task-icons/python_script.svg';
            }
            UiWorkflow['operators'][UiId] = {
              top: 240,
              left: 140,
              type: task,
              properties: {
                title: task.name,
                inputs: {},
                outputs: {}
              }
            }
            workflow.workFlowJson['ui.flowchart'] = JSON.stringify(UiWorkflow);
            if (task) {
              return this.workflowService.createJobWorkflow(workflow)
            } else {
              this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.unable_to_find_pySpark_task`), 'Try Again!', { type: 'error' });
            }
          } else {
            workflow.workFlowJson['ui.flowchart'] = JSON.stringify(UiWorkflow);
            return this.workflowService.createJobWorkflow(workflow);
          }
        })
      );
      this.saveJob$.subscribe(
        (result) => {
          if (result && result.hasOwnProperty('success') && result['success']) {
            this.jobeditorservice.clearJobTasks();
            if (!this.matRemoval) {
              this.dialogRef.close(this.currentJob);
            } else {
              this.router.navigateByUrl(`${"/job-editor"}?id=${result['data'].jobId}`);
            }
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_Creation_success`), '', {
              type: 'success'
            });
          } else {
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.job_creation_Failed`), 'Try Again!', { type: 'error' });
          }
        },
        error => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
      );
    }
  }

  getJobsList() {
    this.jobservice.getAllJob().subscribe(result => {
      if (result.data && result.data.length > 0) {
        const jobList = result.data
        if (this.editOrView) {
          const idx = jobList.findIndex(job => job.jobId === this.jobId);
          if (idx !== -1) {
            jobList.splice(idx, 1);
          }
        }
        this.Jobs = JSON.stringify(jobList)
        this.jobSuccessList = this.jobFiledList = jobList
      }
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
    })
  }
  onNoClick(): void {
    if (this.data1?.mode === 'Edit' || this.data1?.mode === 'View')
      this.dialogRef.close();
    else
      this.router.navigateByUrl("/jobs")
  }
  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent): void {
    // this.onNoClick();
    event.preventDefault();
  }

  @HostListener('document:keydown.enter', ['$event'])
  onEnterKeyPress(event: KeyboardEvent): void {
    if (this.modeValue !== 'View' && !this.jobForm.invalid) {
      this.createPipeline();
      event.preventDefault();
    }
  }

}
