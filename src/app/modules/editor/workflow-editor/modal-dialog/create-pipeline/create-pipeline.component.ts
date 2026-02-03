import { Component, ElementRef, HostListener, Inject, OnInit, Optional, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { PipelineService } from '../../../../service/pipeline.service';
import { IPipeline } from '../../../../model/pipeline';
import { WorkflowService } from '../../../../service/workflow.service';
import { EditorService } from '../../editor.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AbstractControl, FormBuilder, FormControl, Validators } from '@angular/forms';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
import { TimezoneData } from '../../../../../shared/Json/timezone'
import { CronOptions } from 'cron-editor';
@Component({
  selector: 'app-create-pipeline',
  templateUrl: './create-pipeline.component.html',
  styleUrls: ['./create-pipeline.component.css']
})
export class CreatePipelineComponent implements OnInit {
  pipeline: any;
  responseMessage = '';
  enableLoader: boolean = false;
  disableSave: boolean = false;
  currentPipeline: any;
  savePipeline$: Observable<{}>;
  editMode: boolean = false;
  resourceLimit: string = 'low';
  enableLogs: boolean = false;
  logDestinationType: string = '';
  timeZoneString: string = '';
  timeZone: string = '';
  isBatchPipeline: boolean = false;
  timeZoneSparkandPysparkValues: any[] = []
  timeZoneCurrentValue: string = '';
  timeZoneOffset: string = '';
  filterdSparkandPysparkTimeZone: string[] = [];
  cronExpression1: string = '0 0/0 * 1/1 * ? *'
  logType: string = '';
  destValid: boolean = false;
  data: any
  pipelineInfo: IPipeline;
  modeValue: string = ''
  pipelineId: string = ''
  matRemoval: boolean = false
  editorView: boolean = false


  pipelineForm = null;
  classPrimary: string = 'biz-btn-primary'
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

  constructor(

    private router: Router,
    private pipelineService: PipelineService,
    private editorService: EditorService,
    private workflowService: WorkflowService,
    private snackBarService: SnackBarService,
    private fb: FormBuilder,
    private TranslatePipeService: TranslatePipeService,
    private route: ActivatedRoute,
    @Optional() public dialogRef?: MatDialogRef<CreatePipelineComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data1?: any,
  ) {
    this.currentPipeline = undefined;

    this.route.queryParams.subscribe(params => {
      if (params.id && params.mode) {
        this.pipelineId = params['id'];
        this.modeValue = params['mode']
        this.editorView = true
        this.matRemoval = true
      } else if (this.data1 && this.data1.pipeline) {
        this.editorView = true
        this.matRemoval = false
        this.pipeline = {
          name: this.data1.pipeline.pipelineDefinition.name,
          description: this.data1.pipeline.pipelineDefinition.desc
        };
        this.resourceLimit = this.data1.pipeline.resourceLimit || 'low';
        this.editMode = true;
        this.enableLogs = this.data1.pipeline.enableLogs;
        this.isBatchPipeline = this.data1.pipeline.isBatchPipeline
        this.timeZone = this.data1?.pipeline?.scheduleAsBatch?.timeZone
        this.timeZoneString = this.data1?.pipeline?.scheduleAsBatch?.timezoneString
        this.cronExpression1 = this.data1?.pipeline?.scheduleAsBatch?.scheduleTime ? this.data1?.pipeline?.scheduleAsBatch?.scheduleTime : '0 0/0 * 1/1 * ? *'
        if (this.enableLogs) {
          this.logDestinationType = this.data1.pipeline.logDestinationType;
          this.logType = this.data1.pipeline.logType;
          // this.checkDestination(this.logDestinationType);
        }
      } else {
        this.pipeline = {
          name: '',
          description: ''
        };
        this.editorView = false
      }
    });
    if (this.matRemoval)
      this.editPipeline(this.pipelineId)
    this.timeZoneSparkandPysparkValues = TimezoneData
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues
  }

  editPipeline(id) {
    this.pipelineService.getPipelineById(id).subscribe(
      res => {
        if (res && res.hasOwnProperty('success') && res['success']) {
          this.pipelineInfo = res.data;
          this.data = res.data;
          this.pipeline = {
            name: this.data.pipelineDefinition.name,
            description: this.data.pipelineDefinition.desc
          };
          this.resourceLimit = this.data.resourceLimit || 'low';
          this.isBatchPipeline = this.data.isBatchPipeline || false;
          this.pipelineForm = this.fb.group({
            name: [this.pipeline?.name, [Validators.required, Validators.maxLength(30), this.firstCharValid(), this.invalidName()]],
            description: [this.pipeline?.description || '', Validators.maxLength(100)],
            logType: [this.logType || '', this.enableLogs ? [Validators.required] : []],
            resourceLimit: [this.resourceLimit || 'low', Validators.required],
            isBatchPipeline: [this.isBatchPipeline, Validators.required],
            scheduleAsBatch : this.isBatchPipeline ? {} : null
          })
          if(this.isBatchPipeline){
            this.cronExpression1 = this.data?.scheduleAsBatch?.scheduleTime ? this.data?.scheduleAsBatch?.scheduleTime : '0 0/0 * 1/1 * ? *'
            this.timeZoneString = this.data?.scheduleAsBatch?.timezoneString
            this.timeZone = this.data?.scheduleAsBatch?.timeZone
            this.isBatchPipelineChange()
            this.onChangeCron1()
          }
          this.editMode = true;
          this.enableLogs = this.data.enableLogs;
          if (this.enableLogs) {
            this.logDestinationType = this.data.logDestinationType;
            this.logType = this.data.logType;
          }
        }
      }
    )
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

  goBacktoListPage() {
    this.router.navigateByUrl('/pipelines')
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

  createNewPipeline() {
    this.router.navigateByUrl('/createPipeline')
  }

  ngOnInit(): void {
    if (!this.matRemoval) {
      this.pipelineForm = this.fb.group({
        name: [this.pipeline.name || '', [Validators.required, Validators.maxLength(30), this.firstCharValid(), this.invalidName()]],
        description: [this.pipeline.description || '', Validators.maxLength(100)],
        logType: [this.logType || '', this.enableLogs ? [Validators.required] : []],
        resourceLimit: [this.resourceLimit || 'low', Validators.required],
        isBatchPipeline: [this.isBatchPipeline, Validators.required],
        scheduleAsBatch : this.isBatchPipeline ? {} : null
      })
    }
    if(this.isBatchPipeline){
      this.isBatchPipelineChange()
      this.onChangeCron1()
    }
    if (this.data1?.mode === 'View' || this.modeValue === 'View') {
    this.data1?.mode === 'View' || this.modeValue === 'View' ? this.pipelineForm.disable() : this.pipelineForm.enable();
    }
  }

  onNoClick(): void {
    // if (this.editMode) {
      this.dialogRef.close();
    // } else {
      // this.dialogRef.close();
      // this.router.navigateByUrl('pipelines');
    // }
  }

  onCancelClick(): void {
    this.router.navigateByUrl('/pipelines')
    // this.dialogRef.close();
  }

  private getWorkflowJson(pipelineId: string) {
    return {
      pipelineId: pipelineId,
      workFlowJson: this.editorService.getWorkflowJson(),
      spaceKey: sessionStorage.getItem('bvz_spacekey')
    };
  }

  private invokePipelineCreation(body: IPipeline) {
    if(body.isBatchPipeline){
      this.isBatchPipelineChange()
      body['scheduleAsBatch'] = {
        scheduleTime: this.pipelineForm.value.triggerCron,
        timezoneString: this.pipelineForm.value.timeZoneString,
        timeZone: this.pipelineForm.value.timeZone,
      }
    }
    this.savePipeline$ = this.pipelineService.createPipeline(body).pipe(
      mergeMap((response: Object) => {
        this.currentPipeline = response;
        let UiWorkflow = {
          operators: {},
          links: {},
          operatorTypes: {}
        };
        sessionStorage.setItem('currentPipeline', JSON.stringify(response['data']));
        const workflow = this.getWorkflowJson(response['data']['pipelineId'])
        workflow.workFlowJson['ui.flowchart'] = JSON.stringify(UiWorkflow);
        return this.workflowService.createWorkflow(workflow);
      })
    );

    this.savePipeline$.subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result['success']) {
          this.editorService.clearPipelineComponents();
          this.router.navigateByUrl(`/editor?id=${result['data'].pipelineId}`)
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pipeline_Creation_success`), '', {
            type: 'success'
          });
        } else {
          this.responseMessage = 'Pipeline creation Failed, Try Again!';
        }
        this.enableLoader = false;
        this.disableSave = false;
      },
      error => {
        this.responseMessage = 'Oop\'s something went wrong, Try Again!';
        this.enableLoader = false;
        this.disableSave = false;
      }
    );
  }

  createPipeline() {
    const body: IPipeline = {
      pipelineId: '0',
      pipelineDefinition: {
        name: this.pipelineForm.value.name,
        desc: this.pipelineForm.value.description,
      },
      enableLogs: this.enableLogs,
      logDestinationType: this.logDestinationType,
      logType: this.pipelineForm.value.logType,
      resourceLimit: this.pipelineForm.value.resourceLimit,
      components: [],
      createdFrom: 1,
      spaceKey: sessionStorage.getItem('bvz_spacekey'),
      isBatchPipeline:this.pipelineForm.value.isBatchPipeline,
      scheduleAsBatch:this.pipelineForm.value.isBatchPipeline ? {} : null
    };

    // this.dialogRef.close();
    if (this.pipelineForm.value.name) {
      this.disableSave = true;
      this.enableLoader = true;
      this.invokePipelineCreation(body);
    }
  }
  cronValueChange1(event) {
    this.cronExpression1 = event.target.value
  }

  onChangeCron1() {
    this.pipelineForm.controls['triggerCron'].setValue(this.cronExpression1)
  }

  timeZoneValueChange(event) {
    this.timeZoneOffset = event.value
    this.timeZoneSparkandPysparkValues.find((data) => {
      if (data.value === event.value) {
        this.timeZoneCurrentValue = data.offset
        this.pipelineForm.controls['timeZone'].setValue(this.timeZoneCurrentValue)
        this.pipelineForm.controls['timeZoneString'].setValue(this.timeZoneOffset)
      }
    })
  }

  timeZoneSearch(event: KeyboardEvent): void {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.filterdSparkandPysparkTimeZone = this.timeZoneSparkandPysparkValues.filter(data =>
      data.value.toLowerCase().includes(filterValue.toLowerCase())
    );
  }

  isBatchPipelineChange() {
    if (this.pipelineForm?.value?.isBatchPipeline) {
      this.pipelineForm.addControl('triggerCron', new FormControl(this.cronExpression1, [Validators.required]))
      this.pipelineForm.addControl('timeZoneString', new FormControl(this.timeZoneString))
      this.pipelineForm.addControl('timeZone', new FormControl(this.timeZone, [Validators.required]))
    } else {
      this.pipelineForm.removeControl('triggerCron')
      this.pipelineForm.removeControl('timeZone')
      this.pipelineForm.removeControl('timeZoneString')
    }
  }

  updatePipeline() {
    if (this.matRemoval) {
      const body: IPipeline = {
        pipelineId: this.pipelineInfo.pipelineId,
        pipelineDefinition: {
          name: this.pipelineForm.value.name,
          desc: this.pipelineForm.value.description,
        },
        enableLogs: this.pipelineInfo.enableLogs,
        logDestinationType: this.pipelineInfo.logDestinationType,
        logType: this.pipelineInfo.logType,
        resourceLimit: this.pipelineForm.value.resourceLimit,
        components: this.pipelineInfo.components || [],
        createdFrom: 1,
        spaceKey: sessionStorage.getItem('bvz_spacekey'),
        isBatchPipeline:this.pipelineForm.value.isBatchPipeline,
        scheduleAsBatch : this.pipelineForm.value.isBatchPipeline ? {} : null
      };

      if(this.pipelineForm.value.isBatchPipeline){
        body['scheduleAsBatch'] = {
          scheduleTime: this.pipelineForm.value.triggerCron,
          timezoneString: this.pipelineForm.value.timeZoneString,
          timeZone: this.pipelineForm.value.timeZone,
        }
      }
      this.pipelineService.updatePipeline(body).subscribe(result => {
        if (result.success) {
          this.router.navigateByUrl('/pipelines')
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pipeline_update_successfully`), '', { type: 'success' });
        } else {
          this.snackBarService.open(result.message, 'Please try again!', { type: 'error' });
        }
      })
    } else {
      this.dialogRef.close({
        pipelineName: this.pipelineForm.value.name,
        pipelineDescription: this.pipelineForm.value.description,
        pipelineResourceLimit: this.pipelineForm.value.resourceLimit,
        enableLogs: this.enableLogs,
        logDestinationType: this.logDestinationType,
        logType: this.pipelineForm.value.logType,
        isBatchPipeline: this.pipelineForm.value.isBatchPipeline,
        triggerCron: this.pipelineForm.value.triggerCron,
        timeZoneString: this.pipelineForm.value.timeZoneString,
        timeZone: this.pipelineForm.value.timeZone,
      });
    }
  }

  @HostListener('document:keydown.enter', ['$event'])
  onEnterKeyPress(event: KeyboardEvent): void {
    this.editMode ? this.updatePipeline() : this.createPipeline();
    event.preventDefault();
  }
  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent): void {
    this.onCancelClick();
    event.preventDefault();
  }
}
