import { ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormArray, UntypedFormArray, UntypedFormGroup, Validators } from '@angular/forms';
import { debounceTime, interval, Observable, Subject, Subscription } from 'rxjs';
import { EditorService } from '../../../../../../modules/editor/workflow-editor/editor.service';
import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';
import { SnackBarService } from '../../../../../../core/helper/snack-bar.service';
import { DynamicJobFormService } from '../dynamic-job-form.service';
import { CodemirrorComponent } from '@ctrl/ngx-codemirror';
import * as FileSaver from 'file-saver';
import { EditorFromTextArea } from 'codemirror';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { CronOptions } from 'cron-editor';
import { HelperService } from '../../../../../../core/helper/helper.service';
import { Base64Service } from '../../../../../../shared/service/base64.service';
import { MatDialog } from '@angular/material/dialog';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { SchemaViewerComponent } from '../../../../../../modules/editor/workflow-editor/dynamic-form/schema-viewer/schema-viewer.component';
import { TranslatePipeService } from '../../../../../../core/services/translate-service/translate-pipe.service';
declare let XLSX: any;
interface ISelectOption {
  key: string;
  value: string;
}

@Component({
  selector: 'app-dynamic-form-control',
  templateUrl: './dynamic-form-control.component.html',
  styleUrls: ['./dynamic-form-control.component.css']
})
export class DynamicFormControlComponent implements OnChanges {
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.getModifierState && event.getModifierState('Control') && event.keyCode === 32) {
      this.autoCompleteFlag = "autoGlobal";
    }
  }
  private static BASE_URL: string = window['base_url'];
  autoCompleteFlag: string = "off";
  @Input() control: ControlModel<any>;
  @Input() jobId: ControlModel<any>;
  @Input() component: any;
  @Input() compInstId: ControlModel<any>;
  @Input() form: UntypedFormGroup;
  @Output('action') actionControl: EventEmitter<any> = new EventEmitter<any>();
  @Output('changeSibling') siblingControl: EventEmitter<any> = new EventEmitter<any>();
  @Output('deleteFlowchartLink') deleteFlowchartLink: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('file', { read: ElementRef, static: false }) public myInputVariable: ElementRef;
  @ViewChild('upload', { read: ElementRef, static: false }) public myUpload: ElementRef<HTMLElement>;
  @ViewChild('codemirror') ngxCodeMirror: CodemirrorComponent;
  codeMirror: EditorFromTextArea;
  private _codeMirror: any;
  readonly separatorKeysCodes: number[] = [ENTER, COMMA];
  searchInput = '';
  scrollIndex: Number;
  public keyUp = new Subject<string>();
  dpModels: Array<any> = [];
  projects: Array<any> = [];
  sandboxs: Array<any> = [];
  dsLabModels: Array<any> = [];
  dsLabScripts: Array<any> = [];
  autoMLModels: Array<any> = [];
  ingestions: Array<any> = [];
  gaSourcesList: Array<any> = [];
  option: ISelectOption;
  items: Array<any>;
  functionNames: Array<any>;
  secretKeyArrayControls;
  connectionStrArrayControls;
  cronExpression: string = '0 0/0 * 1/1 * ? *';
  trueFlag: boolean = true;
  loader: boolean = false;
  maxDate: Date = new Date();
  columnLengthErr: string;
  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '10rem',
    minHeight: '5rem',
    translate: 'no',
    placeholder: 'Enter text here...',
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

  filteredGlobalVariables: Array<any>;
  globalVariables: Array<any>;
  codeMirrorSus: Subscription;
  classPrimary: string = "biz-btn-primary"
  bucketNames: Array<any> = [];
  dataBaseNameList: Array<any> = [];
  tableList: Array<any> = [];

  constructor(
    private editorService: EditorService,
    private dynamicFormControlService: DynamicJobFormService,
    private helperService: HelperService,
    private base64Service: Base64Service,
    private snackbarService: SnackBarService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private TranslatePipeService: TranslatePipeService
  ) {
    this.setDefaultOption();
    const subscription = this.keyUp
      .pipe(debounceTime(10))
      .subscribe(p => {
        this.onChangeSearch(p['event'], p['ctrl']);
      });

    const intervalObservable: Observable<number> = interval(500);
    this.codeMirrorSus = intervalObservable.subscribe(() => {
      if (this.control && this.control['queryMode'] && !this.control.value && this.ngxCodeMirror && this.ngxCodeMirror.codeMirror) {
        this.ngxCodeMirror.codeMirror.refresh();
      }
    })
  }

  getDriverImageName(key: string) {
    if (key === "com.mysql.jdbc.Driver") return "MySQL";
    if (key === "com.microsoft.sqlserver.jdbc.SQLServerDriver") return "MSSQL";
    if (key === "oracle.jdbc.driver.OracleDriver") return "Oracle";
    if (key === "com.amazon.redshift.jdbc42.Driver") return "redshift";
    if (key === "org.postgresql.Driver") return "Postgres";
    if (key === "clickhouse") return "CLICKHOUSE";
    if (key === "snowflake") return "snowflake";
    if (key === 'standard' || key === 'srv') return 'Mongodb';
  }

  getTriggerValue(control) {
    control.value = this.form.get(control?.key)?.value
    if (control?.value) {
      const idx = control.options.findIndex(o => o.key === control?.value)
      if (idx > -1) {
        return control.options[idx].value
      }
      else {
        return ''
      }
    }
  }

  onChangeSearch(event, control) {
    this.searchInput = event.target.value;
    if (control.key === 'pySparkProjectId' || control.key === 'autoMLProjectId' || control.key === 'dataset_id' || control.key === 'sandbox_id' ||
      control.key === 'sandboxReadTaskId' || control.key === 'sandboxWriterTable') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.projects) : this.projects;
    }
    else if (control.key === 'dsLabModelId') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.dsLabModels) : this.dsLabModels;
    }
    else if (control.key === 'autoMLModelId') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.autoMLModels) : this.autoMLModels;
    }
    else if (control.key === 'schema') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.bucketNames) : this.bucketNames;
    }
    else if (control.key === 'dbName') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.dataBaseNameList) : this.dataBaseNameList;
    }
    else if (control.key === 'table') {
      control.options = (this.searchInput !== '') ? this.filterItem(this.tableList) : this.tableList;
    }
    else if (control.key === 'pySparkScriptId') {
      this.dsLabScripts = JSON.parse(sessionStorage.getItem('dsLabScripts'));
      control.options = (this.searchInput !== '') ? this.filterItem(this.dsLabScripts) : this.dsLabScripts;
    }
    else if (control.key === 'pySparkFunctionName') {
      this.functionNames = JSON.parse(sessionStorage.getItem('pySparkFunctionName'));
      control.options = (this.searchInput !== '') ? this.filterItem(this.functionNames) : this.functionNames;
    } else if (this.dpModels.length > 0) {
      control.options = (this.searchInput !== '') ? this.filterItem(this.dpModels) : this.dpModels;
    } else if (control.isConnectionValidate) {
      control.options = (this.searchInput !== '') ? this.filterItem(control.validationOptions) : control.validationOptions;
    } else {
      control.options = (this.searchInput !== '') ? this.filterItem(this.gaSourcesList) : this.gaSourcesList;
    }
    this.cdr.detectChanges();
  }

  private setDefaultOption() {
    this.option = { key: 'key', value: 'value' };
  }

  private setControlOptionData(data: Array<string>, control, index: number) {
    if (Object.keys(control.dynamicOption).length > 0) {
      const response = control['dynamicOption']['response'];
      [this.option.key, this.option.value] = [response['binding']['value'], response['binding']['label']];
      const request = control['dynamicOption']['request'];
      if (request.url === '') {
        request.url = DynamicFormControlComponent.BASE_URL;
      }
      this.editorService.dynamicRequest(request).subscribe(
        result => {
          const options = (result.hasOwnProperty('success') && result.success) ? result[response['data']] : [];
          return data[index]['options'] = options;
        },
        error => console.log(error)
      );
    }
  }

  ngAfterViewInit() {
    if (this.control.controlType === "queryeditor") {
      setTimeout(() => {
        this.ngxCodeMirror?.codeMirror?.refresh();
      }, 1000);
    }
  }

  ngOnDestroy() {
    if (this.codeMirrorSus) {
      this.codeMirrorSus.unsubscribe()
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.control &&
      changes.control.currentValue.hasOwnProperty('isDynamic') && changes.control.currentValue['isDynamic']) {
      if (Object.keys(changes.control.currentValue.dynamicOption).length > 0) {
        const response = changes.control.currentValue['dynamicOption']['response']['binding'];
        const request = changes.control.currentValue['dynamicOption']['request'];
        request.url = DynamicFormControlComponent.BASE_URL;
        if (changes.control.currentValue.isDynamic && (changes.control.currentValue.key === 'pySparkProjectId' || changes.control.currentValue.key === 'sandboxReadTaskId' ||
          changes.control.currentValue.key === 'pySparkScriptId' || changes.control.currentValue.key === 'pySparkFunctionName' || changes.control.currentValue.key === 'schema' ||
          changes.control.currentValue.key === 'dbName' || changes.control.currentValue.key === 'table')) {
          let serviceName;
          let functionName = '';
          if (changes.control.currentValue.key === 'pySparkProjectId') {
            request.body = { method: 'POST', data: {} };
            const job = JSON.parse(sessionStorage.getItem('currentJob'));
            if (this.component && job && job.jobsBaseInfoId === 'jobBaseInfo_16782812567607773'
              && this.component?.type['taskId'] === 'task_16783408734227114') {
              request.body.data = { environment: ["PySpark"] }
            } else if (this.component && job && (job.jobsBaseInfoId === 'jobBaseInfo_16812925520744926' || job.jobsBaseInfoId === 'jobBaseInfo_16812925520744927')
              && this.component?.type['taskId'] === 'task_16783408734227114') {
              request.body.data = { environment: ["PythonTensorFlow", "PythonPyTorch"] }
            }
            functionName = 'getAllProjects'
            serviceName = this.editorService.getAllProjects(request)
          } else if (changes.control.currentValue.key === 'sandboxReadTaskId') {
            let sourceType = 'all';
            switch (this.form.value.fileFormat) {
              case 'fileTypeCSV': sourceType = 'csv'; break;
              case 'dataTypeJson': sourceType = 'json'; break;
              case 'dataTypeAvro': sourceType = 'avro'; break;
              case 'fileTypeParquet': sourceType = 'parquet'; break;
              case 'fileTypeXML': sourceType = 'xml'; break;
            }
            request.path = '/files/getSandboxDatasetByType';
            request.body = {
              datasourcetype: sourceType,
              // token: 'eyJzZXNpb25WYWxpZGF0ZSI6IiIsImRhdGUiOiIiLCJ1c2VyIjoiMTE2NjM0NDE5Ml8xIiwiYWN0aXZlU2Vzc2lvbiI6Mywic3BhY2UiOiIxMTEyIiwidXNlclNlc3Npb24iOjEsImFsZyI6IkhTMjU2IiwiemlwIjoiR1pJUCJ9.H4sIAAAAAAAAADWTybKiSAAA_8Vz28FmAX0DC1kUimLHC4FsArIVCErH_Pu8mIjJY54z_x6apT78OdA0ACzH0SKT0Idfh_n9-JHF13g-1KxGtaH7u05btT7r_ThmZx3obZ66gVSX-LfGzbr0P2roefHxYcpnNeFWezJVRc6uY9oXr2ChwysT7CAwgk_1NZbsroqkfljmmJCNecBjLW_7h4vmo2DuwI2eS5tVbHieaL1wPVStfdoaBu666GZdQ_JUMCw9nsLKkCrFfbO2WCnWxBOHHVp7ZbqlIyRSSbaq6_zrCnkK6gUYj3IkBFNp1t50ltGUPGylfxika64xfdojW6c-IU9FZOgMmNT-q8tyk4VIK0oeUMSsr0iZPXcxBdby9RLemxNRagjL9R6ELVGel2GYJDMf4zuq5yfX9pgEoMRvLpjYGM02RjxWnavK5K9zVW0ePFKi5zs4TyxvejZQGGq64HirGbh9FYDulzfWKphbuHa95xl1yXgRIxOyjHpw82VlLaURnUuw8Zwv22Idunh2QHah4rEGYpkKhZaA2ZXSz66IToDwbmq5JuMdG_mOkXn_hlmdQ_-CxdtXNGeW0wtpNst1uHyHvIVoeIOisdN8kGT-1Cknu3v3mdUEyoVhik_rjI5wkZnoGbcugXGurU40VeNmXHkL8uZ6wR1BJxPY5PsZsJMLbDLewPQoWLS_AC06yd5vyJyT7E23SiJppFkS6pVZTqOe3h4wBNWVEIsWjCdBbqT8YljuSrEk5llJcNRcEMoylb-ZtwpSP5-wtfjwp8Tf2TFcJvflpsl9cogziZ0d0cEdvSpYRaumfYxTu3zn1yIKP8nX8_zfBzRz-OdfyYdh5hYDAAA.gVMut-ByVn7teCRMtb7qcinEy9LUIej8YS3DAP5JN4U'
              token: sessionStorage.getItem('bvz_token')
            };
            functionName = 'getSandbox'
            serviceName = this.editorService.getSandbox(request)
          } else if (changes.control.currentValue.key === 'pySparkScriptId') {
            if (this.form.get('pySparkProjectId').value) {
              request.body = {
                method: 'POST',
                data: { "projectId": this.form.get('pySparkProjectId').value }
              }
              functionName = 'getAllPublishedNotebooks'
              serviceName = this.editorService.getAllPublishedNotebooks(request)
            }
          } else if (changes.control.currentValue.isDynamic && changes.control.currentValue.key === 'schema') {
            request.body = { method: 'POST', data: { assetType: 'datalake' } };
            functionName = 'getAllBucketNames'
            serviceName = this.editorService.getBucketNames(request)
          }
          else if (changes.control.currentValue.isDynamic && changes.control.currentValue.key === 'dbName') {
            const key = 'dbName'
            if (key && this.form.get(key).value !== '') {
              request.body = {
                method: 'POST',
                data: { "uRefId": this.form.get(key).value, assetType: 'database' }
              };
              functionName = 'getAllDatabases'
              serviceName = this.editorService.getBucketNames(request)
            }
          }
          else if (changes.control.currentValue.isDynamic && changes.control.currentValue.key === 'table') {
            const key = 'table'
            if (key && this.form.get(key).value !== '') {
              request.body = {
                method: 'POST',
                data: { "uRefId": this.form.get(key).value, assetType: 'datalaketable' }
              };
              functionName = 'getAllTables'
              serviceName = this.editorService.getBucketNames(request)
            }
          }
          else if (changes.control.currentValue.key === 'pySparkFunctionName') {
            if (this.form.get('pySparkScriptId').value && this.form.get('pySparkProjectId').value) {
              request['body'] = {
                method: 'POST',
                data: { "id": this.form.get('pySparkScriptId').value }
              }
              functionName = 'getNotebookById'
              serviceName = this.editorService.getNotebookById(request)
            }
          }

          if (serviceName && functionName) {
            this.loader = true;
            serviceName.subscribe(
              (result: any) => {
                switch (functionName) {
                  case 'getAllProjects':
                    if (result && result.success) {
                      changes.control.currentValue['dynamicOption']['response']['binding'] = result['workspaces'];
                      this.projects = [];
                      result['workspaces'].forEach(opt => this.projects.push({
                        value: opt.name,
                        key: opt.id.toString()
                      }));
                      this.control['options'] = this.projects;
                    }
                    break;
                  case 'getAllBucketNames':
                    if (result && result.success) {
                      const lineages = JSON.parse(result?.Lineages)
                      if (Array.isArray(lineages)) {
                        changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({ asset: res.asset, id: res.id, uRefId: res.uRefId }));
                      }
                      this.bucketNames = [];
                      lineages.forEach(opt => this.bucketNames.push({
                        value: opt.asset,
                        key: opt.uRefId,
                        key1: opt.id.toString()
                      }));
                      this.control['options'] = this.bucketNames;
                    }
                    break;
                  case 'getAllDatabases':
                    if (result && result.success) {
                      const lineages = JSON.parse(result?.Lineages)
                      if (Array.isArray(lineages)) {
                        changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({ asset: res.asset, id: res.id, uRefId: res.uRefId }));
                      }
                      this.dataBaseNameList = [];
                      lineages.forEach(opt => this.dataBaseNameList.push({
                        value: opt.asset,
                        key: opt.uRefId,
                        key1: opt.id.toString()
                      }));
                      this.control['options'] = this.dataBaseNameList;
                    }
                    break;
                  case 'getAllTables':
                    if (result && result.success) {
                      const lineages = JSON.parse(result?.Lineages)
                      if (Array.isArray(lineages)) {
                        changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({ asset: res.asset, id: res.id, uRefId: res.uRefId }));
                      }
                      this.tableList = [];
                      lineages.forEach(opt => this.tableList.push({
                        value: opt.asset,
                        key: opt.uRefId,
                        key1: opt.id.toString()
                      }));
                      this.control['options'] = this.tableList;
                    }
                    break;
                  case 'getSandbox':
                    if (result && result.success) {
                      this.projects = [];
                      this.sandboxs = result['sandboxDatasets'];
                      if (changes.control.currentValue.key === 'sandbox_id') {
                        result['sandboxDatasets'].forEach(opt => this.projects.push({
                          value: opt.name,
                          key: opt.id
                        }));
                      } else {
                        result['sandboxDatasets'].forEach(opt => {
                          if (opt.properties) {
                            const fileName = JSON.parse(opt.properties)?.filename
                            this.projects.push({
                              value: opt.name,
                              key: opt.id,
                              file: fileName,
                            })
                          }
                        });
                      }
                      this.control['options'] = this.projects;
                    }
                    break;
                  case 'getAllPublishedNotebooks':
                    if (result && result.success) {
                      changes.control.currentValue['dynamicOption']['response']['binding'] = result['notebooks'];
                      this.dsLabScripts = [];
                      result['notebooks'].forEach(opt => this.dsLabScripts.push({
                        value: opt.notebookName,
                        key: opt.id.toString()
                      }));
                      this.control['options'] = this.dsLabScripts;
                      sessionStorage.setItem('dsLabScripts', JSON.stringify(this.dsLabScripts));
                    }
                    break;
                  case 'getNotebookById':
                    const selectedFuncName = changes.control.currentValue.value;
                    if (result && result.success === "true") {
                      this.setNotebookScriptNFunction(result);
                      sessionStorage.setItem('pySparkFunctionName', JSON.stringify(this.functionNames));
                      this.actionControl.emit({
                        type: 'set-ds-model',
                        key: 'pySparkFunctionName',
                        value: selectedFuncName,
                        options: this.functionNames
                      });
                    }
                    break;
                  default:
                    break;
                }
                this.loader = false;
                this.cdr.detectChanges();
              },
              (error: any) => {
                this.loader = false;
                this.cdr.detectChanges();
              }
            );
          }
        }
        else {
          this.editorService.dynamicRequest(request).subscribe(
            result => {
              const options = (result.hasOwnProperty('success') && result.success) ? result['data'] : [];
              if (this.control['key'] === "scriptName") {
                this.dpModels = [];
                options.forEach(opt => this.dpModels.push({
                  key: opt.scriptName,
                  value: opt.scriptName
                }));
                this.control['options'] = this.dpModels;
                changes.control.currentValue['dynamicOption']['response']['binding'] = result;
                if (response) {
                  let index = options.findIndex(option => option.scriptId == response.scriptId);
                  if (index != -1) {
                    this.form.controls['scriptName'].setValue(this.control.options[index].value);
                    this.form.controls['scriptId'].setValue(response['scriptId']);
                    let date = new Date(parseInt(options[index]['createdOn']));
                    this.form.controls['createdOn'].setValue((date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear());
                    this.sendMetaInfo(options[index].metadata);
                  }
                }
              } else if (this.control['key'] === "ingestionName") {
                this.dpModels = [];
                options.forEach(opt => this.dpModels.push({
                  key: opt.ingestionName,
                  value: opt.ingestionName
                }));
                this.control['options'] = this.dpModels;
                changes.control.currentValue['dynamicOption']['response']['binding'] = result;
                let id = result.data.findIndex(rs => rs.ingestionId === changes.form.currentValue.value.ingestionId);
                if (id !== -1) {
                  this.actionControl.emit({
                    type: 'set-ingestion',
                    keys: ['ingestionName', 'ingestionSecret', 'ingestionId'],
                    options: [result.data[id].ingestionName, result.data[id].ingestionSecret, result.data[id].ingestionId]
                  });
                }
              } else if ((this.control['key'] === 'ingestionId' || this.control['key'] === 'webhook_ingestionId' || this.control['key'] === 'ws_ingestionId') && this.control.value === '') {
                // if details already present no need to call service..
                if (this.control['key'] === 'ingestionId') {
                  this.actionControl.emit({
                    type: 'set-api-data',
                    keys: ['ingestionSecret', 'ingestionId'],
                    options: options
                  });
                } else if (this.control['key'] === 'webhook_ingestionId') {
                  this.actionControl.emit({
                    type: 'set-api-data',
                    keys: ['webhook_ingestionId', 'webhook_ingestionSecret'],
                    options: options
                  });
                } else if (this.control['key'] === 'ws_ingestionId') {
                  this.actionControl.emit({
                    type: 'set-api-data',
                    keys: ['ws_ingestionId', 'ws_ingestionSecret'],
                    options: options,
                  });
                }
                changes.control.currentValue['dynamicOption']['response']['binding'] = result;
              } else if (this.control['key'] === "rmodelName" ||
                this.control['key'] === "sparkmodelName" ||
                this.control['key'] === "pythonmodelName") {
                this.dpModels = [];
                options.forEach(opt => this.dpModels.push({
                  key: opt.modelId,
                  value: opt.aliasName
                }));
                this.control['options'] = this.dpModels;
                changes.control.currentValue['dynamicOption']['response']['binding'] = result;
                let id = result.data.findIndex(rs => rs.modelName === changes.control.currentValue.value);
                this.actionControl.emit({
                  type: 'set-option',
                  key: this.control['key'],
                  option: (id !== -1) ? result.data[id].modelId : result.data[0].modelId
                });
              } else {
                return this.control['options'] = options;
              }
            },
            // error => console.log(error)
          );
        }
      }
    } else if (changes && changes.control && changes.control.currentValue && changes.control.currentValue.key === 'scheduleTime') {
      if (changes.control.currentValue.value == '') {
        this.cronExpression = '0 0/0 * 1/1 * ? *';
      } else {
        this.cronExpression = changes.control.currentValue.value;
      }
    } else {
      this.setDefaultOption();
    }
  }

  setNotebookScriptNFunction(result) {
    let script = '';
    if (JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content) {
      script = JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content;
      this.actionControl.emit({
        type: 'set-dsScript',
        key: 'pySparkScript',
        script: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content),
        length: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content).split(/\r\n|\r|\n/).length
      });
      this.functionNames = [];
      this.functionNames = this.editorService.getFunctionNamesFromScript(script);
      sessionStorage.setItem('pySparkFunctionName', JSON.stringify(this.functionNames));
      if (!!this.functionNames.length) {
        this.actionControl.emit({
          type: 'set-ds-model',
          key: 'pySparkFunctionName',
          value: this.functionNames[0].key,
          options: this.functionNames
        });
      } else {
        this.actionControl.emit({
          type: 'set-ds-model',
          key: 'pySparkFunctionName',
          value: '',
          options: []
        });
      }
    } else {
      this.actionControl.emit({
        type: 'set-dsScript',
        key: 'pySparkScript',
        script: '',
        length: 3
      });
      this.actionControl.emit({
        type: 'set-ds-model',
        key: 'pySparkFunctionName',
        value: '',
        options: []
      });
    }
  }

  refreshIngestion(ctrl) {
    let ref_request = {
      "path": "api/v1/apiingestion/refreshIngestionSecret",
      "method": "get"
    }
    this.editorService.dynamicRequest(ref_request).subscribe(
      result => {
        const options = (result.hasOwnProperty('success') && result.success) ? result['data'] : [];
        if (this.form.controls.hasOwnProperty('ingestionSecret')) {
          this.actionControl.emit({
            type: 'set-api-data',
            keys: ['ingestionSecret'],
            options: { ingestionSecret: options }
          });
        } else if (this.form.controls.hasOwnProperty('webhook_ingestionSecret')) {
          this.actionControl.emit({
            type: 'set-api-data',
            keys: ['webhook_ingestionSecret'],
            options: { webhook_ingestionSecret: options }
          });
        } else if (this.form.controls.hasOwnProperty('ws_ingestionSecret')) {
          this.actionControl.emit({
            type: 'set-api-data',
            keys: ['ws_ingestionSecret'],
            options: { ingestionSecret: options }
          });
        }
      },
      error => {
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      });
  }
  get isValid() {
    if (this.form) {
      const control = this.form.controls[this.control.key];
      return (control) ? control.valid : false;
    }
  }

  sendMetaInfo(metaData) {
    let metadataInfo = (metaData == "Json" ? {} : JSON.parse(metaData));
    if (metadataInfo && metadataInfo.profileInfo) {
      metadataInfo.profileInfo.sort(function (a, b) {
        return a.orderInPreperation - b.orderInPreperation;
      });
      this.actionControl.emit({
        type: 'meta-info',
        metaData: metadataInfo
      });
    }
  }

  addNewRow(control): void {
    this[control.key] = this.form.get(control.key) as UntypedFormArray;
    const controlProperty = [];
    control.properties[0].forEach(element => {
      delete element.value;
      controlProperty.push(element);
    });
    this[control.key].push(this.dynamicFormControlService.createGroup(controlProperty));
    control.properties.push(controlProperty);
    control.properties = [...control.properties];
    this.cdr.detectChanges();
  }

  addNewDynamicRow(control): void {
    this[control.key] = this.form.get(control.key) as UntypedFormArray;
    const controlProperty = [];
    control.properties[0].forEach(element => {
      if (element.key === 'fieldName' || element.key === 'condition' || element.key === 'logicalCondition' ||
        element.key === 'formulaType' || element.key === 'outputFieldName' || (control.key === 'aggregation' && element.key === 'operation') ||
        element.key === 'alias') {
        delete element.value;
        controlProperty.push(element);
      }
    });
    this[control.key].push(this.dynamicFormControlService.createGroup(controlProperty));
    control.properties.push(controlProperty);
    control.properties = [...control.properties];
    this.cdr.detectChanges();
  }

  addNewIterableRow(control, parentControl, index): void {
    this['conditionOutevent'] = this.form.get('conditionOutevent') as UntypedFormArray;
    const controlProperty = [];
    control.properties[0].forEach(element => {
      delete element.value;
      controlProperty.push(element);
    });
    const formgroup = this.dynamicFormControlService.createGroup(controlProperty);
    const formArray: UntypedFormArray = this['conditionOutevent'].controls[index].controls.conditions;
    formArray.push(formgroup);
    control.properties.push(control.properties[0]);
    this.cdr.detectChanges();
  }

  clearControl(control, index): void {
    const arrayControl = <UntypedFormArray>this.form.get(control.key)['controls'][index];
    if (arrayControl) {
      arrayControl.reset();
    }
  }

  removeControl(control, index): void {
    const arrayControl = <UntypedFormArray>this.form.get(control.key);
    if (arrayControl.controls[index]) {
      arrayControl.removeAt(index);
      control.properties.splice(index, 1);
      if (control.isLinkDelete) {
        this.deleteFlowchartLink.emit({
          index: index
        });
      }
    }
  }

  removeNestedRow(control, index, j): void {
    const arrayControl = <UntypedFormArray>this.form.get('conditionOutevent');
    if (arrayControl.controls[index]['controls'].conditions.controls.length === 1) {
      arrayControl.controls[index]['controls'].conditions.controls[0].reset();
    } else {
      arrayControl.controls[index]['controls'].conditions.removeAt(j);
      const ti = control.properties[index].findIndex(cp => cp.controlType === 'iterable');
      control.properties[index][ti].properties.splice(j, 1);
      // if (control.isLinkDelete) {
      //     this.deleteFlowchartLink.emit({
      //         index: index
      //     });
      // }
    }
    this.cdr.detectChanges();
  }

  onChangeCheckBox(control, isIterable = false, parentControl?, idx?) {
    /** if isContainsNestedControl is true then it contains nested controls */
    if (control.isContainsNestedControl && control.key !== 'createPartition' && control.key !== 'readDir' && control.key !== 'enableTimeTravel'
      && control.key !== 'connectionStr' && control.key !== 'isExternal' && control.key !== 'producerIsExternal' && control.key !== 'secretKey') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === false);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (this.form.get(control.key).value) {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        })
      } else {
        this.actionControl.emit({
          type: 'add-sns-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isContainsNestedControl && (control.key === 'enableTimeTravel')) {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === true);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (!this.form.get(control.key).value) {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        })
      } else {
        this.actionControl.emit({
          type: 'add-sns-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isContainsNestedControl && control.key === 'readDir') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === false);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (this.form.get(control.key).value) {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        })
      } else {
        this.actionControl.emit({
          type: 'add-blobe-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isContainsNestedControl && control.key === 'secretKey') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === true);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      //this.secretKeyArrayControls = controlsArray;
      localStorage.setItem('secretKeyArrayControls', JSON.stringify(controlsArray));
      if (this.form.get(control.key).value) {
        if (this.form.value.connectionStr) {
          this.form.value.connectionStr = false;
          this.actionControl.emit({
            type: 'remove-control',
            key: 'connectionStr',
            controls: JSON.parse(localStorage.getItem('connectionStrArrayControls')) || []
          });
        }
        this.actionControl.emit({
          type: 'add-blobe-control',
          key: control.key,
          controls: controlsArray || []
        });
      } else {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isContainsNestedControl && control.key === 'connectionStr') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === true);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      //this.connectionStrArrayControls = controlsArray;
      localStorage.setItem('connectionStrArrayControls', JSON.stringify(controlsArray));
      if (this.form.get(control.key).value) {
        if (this.form.value.secretKey) {
          this.form.value.secretKey = false;
          this.actionControl.emit({
            type: 'remove-control',
            key: 'secretKey',
            controls: JSON.parse(localStorage.getItem('secretKeyArrayControls')) || []
          });
        }
        this.actionControl.emit({
          type: 'add-blobe-control',
          key: control.key,
          controls: controlsArray || []
        });
      } else {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isContainsNestedControl && (control.key === 'isExternal' || control.key === 'producerIsExternal')) {
      const options: Array<any> = control.options;
      const index = options.findIndex(o => o.key === this.form.get(control.key).value);
      const controlSet = control.options[index]['controlSet'];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (this.form.get(control.key).value) {
        this.actionControl.emit({
          type: 'add-config-control',
          key: control.key,
          controls: controlsArray || []
        });
      } else {
        this.actionControl.emit({
          type: 'remove-config-control',
          key: control.key,
          controlNames: ['producerBootstrapServers', 'producerConfig', 'bootstrapServers', 'config']
        });
      }
    }
    if (control.isContainsNestedControl && control.key === 'createPartition') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === true);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (this.form.get(control.key).value) {
        if (controlSet[0].value === 'Index') {
          controlsArray.push(this.dynamicFormControlService.getControls(this.control.options[1].controlSet[0].options[1].controlSet)[0]);
        }
        this.actionControl.emit({
          type: 'add-blobe-control',
          key: control.key,
          controls: controlsArray || []
        });
      } else {
        if (this.form.controls.hasOwnProperty('partitionColumn')) {
          controlsArray.push(this.dynamicFormControlService.getControls(this.control.options[1].controlSet[0].options[1].controlSet)[0]);
        }
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.key === 'hasMultiInOut') {
      const flag = this.form.get(control.key).value;
      if (flag) {
        this.form.get('inputs').enable();
        this.form.get('inputsConfiguration').enable();
      } else {
        this.form.get('inputs').disable();
        this.form.get('inputsConfiguration').disable();
      }
    }
    if (control.isContainsNestedControl && control.key === 'basic_auth') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === true);
      const controlSet = control.options[index]['controlSet'] || [];
      const controlsArray = this.dynamicFormControlService.getControls(controlSet);
      if (this.form.get(control.key).value) {
        this.actionControl.emit({
          type: 'add-control',
          key: control.key,
          controls: controlsArray || []
        });
      } else {
        this.actionControl.emit({
          type: 'remove-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
  }

  onChangeTextArea(control) {
    if (control.key === 'script') {
      const script = this.form.get(control.key).value;
      const functionNames = this.editorService.getFunctionNamesFromScript(script);
      this.actionControl.emit({
        type: 'add-option-data',
        key: 'startFunName',
        options: functionNames || []
      });
      if (this.control.hasOwnProperty('scriptValid')) {
        this.control['scriptValid'] = false;
        this.actionControl.emit({
          type: 'set-script-validity',
          key: this.control['key'],
          value: false
        });
      }
    }
  }

  changeScriptFlag(control) {
    if (control.key === 'script') {
      const script = this.form.get(control.key).value;
      if (this.control.hasOwnProperty('scriptValid')) {
        this.control['scriptValid'] = false;
        this.actionControl.emit({
          type: 'set-script-validity',
          key: this.control['key'],
          value: false
        });
      }
    }
  }

  onChangeTextBox(control) {
    // if (control.key === 'fieldName') {
    //   const fields = this.form.get('inputFields').value;
    //   const fieldValues = [];
    //   fields.forEach(f => fieldValues.push({
    //     key: f.fieldName,
    //     value: f.fieldName
    //   }));
    //   this.actionControl.emit({
    //     type: 'add-fields-data',
    //     keyList: ['aggregationField', 'operations', 'windowField'],
    //     options: fieldValues || []
    //   });
    // }
  }
  onChangeCron(control) {
    this.form.get(control.key).setValue(this.cronExpression);
  }

  loadDatabases(dbId: string) {
    this.dataBaseNameList = []
    this.tableList = []
    this.form.controls['dbName']['options'] = [];
    this.form.controls['table']['options'] = [];
    const request: any = {
      body: {
        method: 'POST',
        data: {
          parentReferenceId: dbId,
          assetType: 'database'
        }
      }
    };
    this.editorService.getBucketNames(request).subscribe(
      result => {
        if (result && result.Lineages !== '[]' && result.success) {
          let lineages = JSON.parse(result['Lineages'])
          lineages.forEach(opt => this.dataBaseNameList.push({
            value: opt.asset,
            key: opt.uRefId,
            key1: opt.id.toString()
          }));
          this.form.controls['dbName']['options'] = this.dataBaseNameList;
          this.actionControl.emit({
            type: 'set-dbname',
            key: 'dbName',
            value: this.dataBaseNameList[0].key1,
            options: this.dataBaseNameList
          })
          this.loadTables(this.dataBaseNameList[0].key1);
        }
        else {
          this.form.controls['dbName']['options'] = [];
          this.actionControl.emit({
            type: 'set-dbname',
            key: 'dbName',
            value: '',
            options: []
          });
          this.snackbarService.open('No databases available. Please select another project.', 'Select another project', { type: 'error' });
        }
      },
      (error) => {
        return
      }
    )
  }

  loadTables(dbId: string) {
    this.form.controls['table']['options'] = [];
    const request: any = {
      body: {
        method: 'POST',
        data: {
          parentReferenceId: dbId,
          assetType: 'datalaketable'
        }
      }
    };
    this.editorService.getBucketNames(request).subscribe(result => {
      if (result?.success && result.Lineages !== '[]') {
        const lineages = JSON.parse(result.Lineages);
        this.tableList = lineages.map(opt => ({
          key: opt.uRefId,
          key1: opt.id.toString(),
          value: opt.asset
        }));
        this.actionControl.emit({
          type: 'set-dbname',
          key: 'table',
          value: this.tableList[0].key1,
          options: this.tableList
        });
      } else {
        this.actionControl.emit({
          type: 'set-dbname',
          key: 'table',
          value: '',
          options: []
        });
        this.snackbarService.open(
          'No tables available. Please select another database.',
          'Close',
          { type: 'error' }
        );
      }
    });
  }

  onChangeInput(ev) {
    try {
      if (this.autoCompleteFlag === 'autoGlobal' && !!this.globalVariables.length) {
        if (this.control.mask && this.control.mask['isNumber']) {
          this.filteredGlobalVariables = this.globalVariables.reduce((p, d) => {
            if (d.name.toLowerCase().includes(ev.target.value) && !isNaN(d.value)) {
              p.push(d);
            }
            return p;
          }, []);
        } else {
          this.filteredGlobalVariables = this.globalVariables.reduce((p, d) => {
            if (d.name.toLowerCase().includes(ev.target.value)) {
              p.push(d);
            }
            return p;
          }, []);
        }
      }
      if (ev.target.value === '') {
        this.cronExpression = '0 0/0 * 1/1 * ? *';
      } else {
        this.cronExpression = ev.target.value;
      }
    } catch (e) {
      console.log(e);
    }
  }

  onChangeNestedIterable(control) {
    const fields = this.form.get(control.key).value;
    control.value = fields;
    if (control.key === 'inputs') {
      this.siblingControl.emit({
        controlKey: 'inputsConfiguration',
        iterations: parseInt(fields)
      });
    } else {
      let formValues = {};
      Object.keys(this.form.controls).forEach(key => formValues[key] = this.form.controls[key].value);
      this.siblingControl.emit({
        controlKey: 'outputsConfiguration',
        iterations: parseInt(fields),
        formValues: formValues
      });
    }
  }

  onChangeDropdown(control, isIterable = false, parentControl?, idx?) {
    /** if isContainsNestedControl is true then it contains nested controls */
    if (control.isContainsNestedControl && !control.isLoadComponent &&
      (control.key !== "partitionBy" && control.key !== "readUsingDocker" && control.key !== 'saveMode' && control.key !== 'pyw_saveMode'
        && control.key !== "authentication_sftp" && control.key !== "volumeType" && control.key !== "dsLabVolumeType" &&
        control.key !== "changestream_connectionType" && control.key !== "aggregate_connectionType" && control.key !== "condition" && !(control.key === 'fileFormat' && this.component.type.taskId === "task_16749730293616676") &&
        control.key !== "recordType" && control.key !== "producerRecordType" && control.key !== "formulaType" && control.key !== "operation" &&
        control.key !== "type" && control.key !== "securityType" && control.key !== 'hudiQueryType' &&
        control.key !== "startFrom" && control.key !== 'body' && control.key !== 'readUsing')) {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
      control.value = this.form.get(control.key).value;
      if (index !== -1) {
        const controlSet = control.options[index]['controlSet'] || [];
        const controlsArray = this.dynamicFormControlService.getControls(controlSet);
        this.actionControl.emit({
          type: 'add-control',
          key: control.key,
          controls: controlsArray || []
        });
      }
      if (control.key == 'sandboxReaderStorageType') {
        this.form.controls['fileFormat'].setValue('')
        this.actionControl.emit({
          type: 'add-control-second',
          key: 'fileFormat',
          controls: []
        });
      }
      if (control.key == 'hudiTableWriteType') {
        this.form.controls['hudiQueryType'].setValue('')
        this.actionControl.emit({
          type: 'add-control-second',
          key: 'hudiQueryType',
          controls: []
        });
      }
      if (control.key === 'changestream_operationtype') {
        if (this.form.get(control.key).value.includes('update')) {
          const controlSet = control.options[options.findIndex((o) => o.key === 'update')]['controlSet'] || [];
          const controlsArray = this.dynamicFormControlService.getControls(controlSet);
          this.actionControl.emit({
            type: 'add-control',
            key: control.key,
            controls: controlsArray || []
          });
        } else {
          const controlSet = control.options[options.findIndex((o) => o.key === 'update')]['controlSet'] || [];
          const controlsArray = this.dynamicFormControlService.getControls(controlSet);
          this.actionControl.emit({
            type: 'remove-control',
            key: control.key,
            controls: controlsArray || []
          });
        }
      }
    } else if (control.isContainsNestedControl && !control.isLoadComponent && control.key !== "securityType"
      && control.key !== "startFrom" && (control.key === "partitionBy" || control.key === "readUsingDocker" || control.key === "aggregate_connectionType" || control.key === "changestream_connectionType" ||
        control.key === 'saveMode' || control.key === 'pyw_saveMode' || control.key === "authentication_sftp" || control.key === "volumeType" || control.key === "dsLabVolumeType" || (control.key === 'fileFormat' && this.component.type.taskId === "task_16749730293616676")
        || control.key === 'recordType' || control.key === 'readUsing' || control.key === "producerRecordType" || control.key === 'body' || control.key === 'hudiQueryType')) {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
      control.value = this.form.get(control.key).value;
      if (index !== -1) {
        const controlSet = control.options[index]['controlSet'] || [];
        const controlsArray = this.dynamicFormControlService.getControls(controlSet);
        this.actionControl.emit({
          type: 'add-control-second',
          key: control.key,
          controls: controlsArray || []
        });
      }
    } else if (control.isContainsNestedControl && !control.isLoadComponent && this.form.get('formula') && (control.key === "formulaType" || control.key === "operation")) {
      control.value = this.form.get('formula')['controls'][idx].value[control.key];
      const controlToAdd = this.form.get('formula')['controls'][idx].controls[control.key];
      const controlIndex = control.options.findIndex(ctrl => ctrl.key === control.value);
      const controlsArray = this.dynamicFormControlService.getControls(control.options[controlIndex]['controlSet']);
      this.actionControl.emit({
        type: control.key === 'formulaType' ? 'add-formulaType-control' : 'add-type-control',
        key: control.key,
        ctrlIdx: controlIndex,
        mainIdx: idx,
        controls: controlsArray || []
      });
    } else if (control.isContainsNestedControl && this.form.get('aggregation') && !control.isLoadComponent && control.key === "operation") {
      control.value = this.form.get('aggregation')['controls'][idx].value[control.key];
      const controlIndex = control.options.findIndex(ctrl => ctrl.key === control.value);
      const controlsArray = this.dynamicFormControlService.getControls(control.options[controlIndex]['controlSet']);
      this.actionControl.emit({
        type: 'add-dynamic-iterable-control',
        key: control.key,
        ctrlIdx: controlIndex,
        mainIdx: idx,
        controlName: 'aggregation',
        controls: controlsArray || []
      });
    } else if (control.isContainsNestedControl && this.form.get('filters') && !control.isLoadComponent && control.key === "condition") {
      control.value = this.form.get('filters')['controls'][idx].value[control.key];
      const controlIndex = control.options.findIndex(ctrl => ctrl.key === control.value);
      const controlsArray = this.dynamicFormControlService.getControls(control.options[controlIndex]['controlSet']);
      this.actionControl.emit({
        type: 'add-dynamic-iterable-control',
        key: control.key,
        ctrlIdx: controlIndex,
        mainIdx: idx,
        controlName: 'filters',
        controls: controlsArray || []
      });
    } else if (control.isContainsNestedControl && !control.isLoadComponent && control.key === "securityType") {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
      control.value = this.form.get(control.key).value;
      if (index !== -1) {
        const controlSet = control.options[index]['controlSet'] || [];
        const controlsArray = this.dynamicFormControlService.getControls(controlSet);
        this.actionControl.emit({
          type: 'add-control-third',
          key: control.key,
          controls: controlsArray || []
        });
      }
    } else if (control.isDynamic && control.key === 'sandboxReadTaskId') {
      control.value = this.form.get(control.key).value;
      const idx = control.options.findIndex(o => o.key == control.value)
      this.actionControl.emit({
        type: 'sandbox-reader-file',
        key: 'sandboxReaderTable',
        value: control.options[idx]
      });
    }
    else if (control.isContainsNestedControl && !control.isLoadComponent &&
      control.key === 'startFrom') {
      const options: Array<any> = control.options;
      const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
      control.value = this.form.get(control.key).value;
      if (index !== -1) {
        const controlSet = control.options[index]['controlSet'] || [];
        const controlsArray = this.dynamicFormControlService.getControls(controlSet);
        this.actionControl.emit({
          type: 'add-control-fourth',
          key: control.key,
          controls: controlsArray || []
        });
      }
    }
    if (control.isFixedIterable) {
      const keyValue = this.form.get('inputArgument').value[idx].key;
      this.actionControl.emit({
        type: 'set-iterable-control',
        value: keyValue === 'event_args' ? true : false,
        index: idx
      });
      if (keyValue === 'event_args') {
        let ctrl = this.form.controls;
        (<UntypedFormArray>this.form.controls['inputArgument']).at(idx).setValue({
          key: keyValue,
          value: 'true'
        })
      } else {
        (<UntypedFormArray>this.form.controls['inputArgument']).at(idx).setValue({
          key: keyValue,
          value: ''
        });
      }
    }
    /** Event invoking */
    if (control.events && control.events['onChange']) {
      const selectedControl = this.form.get(control.key);
      const setField = control.events['onChange']['setField'];
      const selectedControlDataConfigValue = control.events['onChange'].dataConfig[selectedControl.value];
      if (this.form.controls[setField]) { this.form.controls[setField].setValue(null); }
      if (selectedControlDataConfigValue.enableControl) {
        this.form.controls[setField].enable();
      } else {
        this.form.controls[setField].disable();
      }
      this.actionControl.emit({
        type: 'add-option-data',
        key: setField,
        options: selectedControlDataConfigValue.values || []
      });
    }
    /** Load component based on id */
    if (control.isLoadComponent && isIterable) {
      const allComponents = this.editorService.getComponentData();
      const componentArray = [...allComponents.system.Reader, ...allComponents.system.Writer];
      const selectedtaskId = this.form.get(parentControl.key)['controls'][idx].get(control.key).value;
      const selectedComponentInfo = componentArray.filter(component => component.taskId === selectedtaskId);
      const controlsArray = this.dynamicFormControlService.getControls(selectedComponentInfo[0].taskUIMetaData.properties);
      this.actionControl.emit({
        type: 'add-control',
        key: control.key,
        controls: controlsArray || []
      });
    }
    /** Load data for advanced meta information*/
    if (control.isAdvanced) {
      const fields = this.form.get(control.key).value;
      control.value = fields;
      if (control.key === 'inputs') {
        this.siblingControl.emit({
          controlKey: 'inputsConfiguration',
          iterations: parseInt(fields)
        });
      } else {
        let formValues = {};
        Object.keys(this.form.controls).forEach(key => formValues[key] = this.form.controls[key].value);
        this.siblingControl.emit({
          controlKey: 'outputsConfiguration',
          iterations: parseInt(fields),
          formValues: formValues
        });
      }
    }
    /** Dataprep Script Runner dropdown change */
    // if (control.isDynamic && !control.isConnectionValidate && control.options.length > 0) {
    if (control.isDynamic && control.options.length > 0) {
      const controlVal = this.form.get(control.key).value;
      const controlObj = control['dynamicOption']['response']['binding'];
      if (controlObj && controlObj.data && controlObj.data[0].hasOwnProperty('scriptName')) {
        let ctrlValues = controlObj.data.find(ctrl => ctrl.scriptName === controlVal);
        const keys = Object.keys(this.form.controls);
        keys.splice(keys.indexOf(control.key), 1);
        keys.forEach(key => {
          switch (key) {
            case 'scriptId': {
              this.form.controls[key].setValue(ctrlValues['scriptId']);
              break;
            }
            case 'script': {
              let script = this.base64Service.decode(ctrlValues['script']);
              this.form.controls[key].setValue(script);
              break;
            }
            case 'createdOn': {
              let date = new Date(parseInt(ctrlValues['createdOn']));
              this.form.controls[key].setValue((date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear());
              break;
            }
          }
        });
        this.sendMetaInfo(ctrlValues.metadata);
      }
      else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('asset') && control.key === 'schema') {
        const formValue = controlObj.find(res => res.uRefId === this.form.get('schema')?.value)?.id;
        this.dataBaseNameList = []
        this.tableList = []
        this.actionControl.emit({
          type: 'set-dbname',
          key: 'dbName',
          value: '',
          options: []
        });
        this.actionControl.emit({
          type: 'set-dbname',
          key: 'table',
          value: '',
          options: []
        });
        this.loadDatabases(formValue.toString())
      }
      else if (control.key === 'dbName') {
        this.dataBaseNameList = control.options
        const formValue = this.dataBaseNameList.find(res => res.key === this.form.get('dbName').value)?.key1
        this.tableList = []
        this.actionControl.emit({
          type: 'set-dbname',
          key: 'table',
          value: '',
          options: []
        });
        this.loadTables(formValue);
      }
      else if (controlObj && controlObj.data && controlObj.data[0].hasOwnProperty('ingestionName')) {
        let ctrlValues = controlObj.data.find(ctrl => ctrl.ingestionName === controlVal);
        const keys = Object.keys(this.form.controls);
        keys.splice(keys.indexOf(control.key), 1);
        keys.forEach(key => {
          switch (key) {
            case 'ingestionName': {
              this.form.controls[key].setValue(ctrlValues['ingestionName']);
              break;
            }
            case 'ingestionSecret': {
              this.form.controls[key].setValue(ctrlValues['ingestionSecret']);
              break;
            }
            case 'ingestionId': {
              this.form.controls[key].setValue(ctrlValues['ingestionId']);
              break;
            }
          }
        });
      } else if (control.key === 'dataset_id') {
        let body = {
          // referenceId: "618332160",
          referenceId: controlVal.toString(),
          type: '1'
        };
        this.editorService.datasetMapping(body).subscribe(
          result => {
            if (result && !!result.length) {
              let res = result.map(re => {
                return {
                  key: re.id,
                  value: re.name
                }
              })
              this.actionControl.emit({
                type: 'add-dataset-prep',
                options: res,
                key: 'prep_ids',
              });
            } else {
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.no_Preparations_found`), 'Select another Dataset', {
                type: 'error'
              });
            }
          }, error => {
            console.log(error);
          }
        );
      }
      else if (control.key === 'sandbox_id') {
        let body = {
          referenceId: controlVal.toString(),
          type: '2'
        };
        this.editorService.datasetMapping(body).subscribe(
          result => {
            if (result && !!result.length) {
              let res = result.map(re => {
                return {
                  key: re.id,
                  value: re.name
                }
              })
              this.actionControl.emit({
                type: 'add-dataset-prep',
                options: res,
                key: 'prep_ids',
              });
            } else {
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.no_Preparations_found`), 'Select another Dataset', {
                type: 'error'
              });
            }
          }, error => {
            console.log(error);
          }
        );
      }
      else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('serviceId')) {
        let serviceIdIdx = controlObj.findIndex(ctrl => ctrl.serviceId === parseInt(controlVal));
        let request = control.dynamicOption['request'];
        let skey = request.body.spacekey;
        request.body = {
          serviceId: controlObj[serviceIdIdx].serviceId,
          spacekey: skey
        };
        // request.path = 'cxf/datasource/vieweditqueryservice';
        request.path = '/datasource/vieweditqueryservice';
        this.editorService.viewEditQueryService(request).subscribe(
          result => {
            this.actionControl.emit({
              type: 'add-dataset-data',
              data: result.queryServices.queryService
            });
          }, error => {
            console.log(error);
          }
        );
      }
      else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('name') && control.key === 'autoMLProjectId') {
        let request = [];
        request['body'] = {
          method: 'POST',
          // data: { "projectId": this.form.get('autoMLProjectId').value }
          data: { "projectId": parseInt(this.form.get('autoMLProjectId').value) }
        }
        this.editorService.getAllAutoMLModels(request).subscribe(
          result => {
            if (result && result.success === true) {
              this.autoMLModels = [];
              result['notebookModels'].forEach(opt => this.autoMLModels.push({
                value: opt.modelName,
                key: opt.id.toString()
              }));
              this.form.controls['autoMLModelId']['options'] = this.autoMLModels;
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'autoMLModelId',
                value: result['notebookModels'][0].id.toString(),
                options: this.autoMLModels
              });
            } else {
              this.form.controls['autoMLModelId']['options'] = [];
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'autoMLModelId',
                value: '',
                options: []
              });
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.no_models_found`), 'Select another project', {
                type: 'error'
              });
            }
          },
          error => console.log(error)
        )
      }
      else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('name')) {
        // let projectIdindex = controlObj.findIndex(ctrl => ctrl.projectId === parseInt(controlVal));
        let request = [];
        request['body'] = {
          method: 'POST',
          data: { "projectId": this.form.get('pySparkProjectId').value }
        }
        this.editorService.getAllPublishedNotebooks(request).subscribe(
          result => {
            if (result && result.success === true) {
              this.dsLabScripts = [];
              result['notebooks'].forEach(opt => this.dsLabScripts.push({
                value: opt.notebookName,
                key: opt.id.toString()
              }));
              this.form.controls['pySparkScriptId']['options'] = this.dsLabScripts;
              sessionStorage.setItem('dsLabScripts', JSON.stringify(this.dsLabScripts));
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'pySparkScriptId',
                value: result['notebooks'][0].id.toString(),
                options: this.dsLabScripts
              });
              let req = [];
              req['body'] = {
                method: 'POST',
                data: { "id": result['notebooks'][0].id.toString() }
              }
              this.editorService.getNotebookById(req).subscribe(
                result => {
                  if (result && result.success === "true") {
                    this.setNotebookScriptNFunction(result);
                    if (JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries && JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries)) {
                      this.actionControl.emit({
                        type: 'set-option',
                        key: 'pySparkExternalLibrary',
                        option: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries).map(x => x.name).toString()
                      });
                    } else {
                      this.actionControl.emit({
                        type: 'set-option',
                        key: 'pySparkExternalLibrary',
                        option: ''
                      });
                    }
                  } else {
                    this.actionControl.emit({
                      type: 'set-option',
                      key: 'pySparkExternalLibrary',
                      option: ''
                    });
                  }
                },
                error => console.log(error)
              );
            }
            else {
              this.form.controls['pySparkScriptId']['options'] = [];
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'pySparkScriptId',
                value: '',
                options: []
              });
              this.actionControl.emit({
                type: 'set-dsScript',
                key: 'pySparkScript',
                script: '',
                length: 3
              });
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'pySparkFunctionName',
                value: '',
                options: []
              });
              this.actionControl.emit({
                type: 'set-option',
                key: 'pySparkExternalLibrary',
                option: ''
              });
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.no_Scripts_found`), 'Select another project', {
                type: 'error'
              });
            }
          },
          error => console.log(error)
        )
      } else if (control.key === "pySparkScriptId") {
        let request = [];
        request['body'] = {
          method: 'POST',
          data: { "id": this.form.get('pySparkScriptId').value }
        }
        this.editorService.getNotebookById(request).subscribe(
          result => {
            if (result && result.success === "true") {
              this.setNotebookScriptNFunction(result);
              if (JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries && JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries)) {
                this.actionControl.emit({
                  type: 'set-option',
                  key: 'pySparkExternalLibrary',
                  option: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries).map(x => x.name).toString()
                });
              } else {
                this.actionControl.emit({
                  type: 'set-option',
                  key: 'pySparkExternalLibrary',
                  option: ''
                });
              }
            }
            else {
              this.actionControl.emit({
                type: 'set-dsScript',
                key: 'pySparkScript',
                script: '',
                length: 3
              });
              this.actionControl.emit({
                type: 'set-ds-model',
                key: 'pySparkFunctionName',
                value: '',
                options: []
              });
              this.actionControl.emit({
                type: 'set-option',
                key: 'pySparkExternalLibrary',
                option: ''
              });
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.no_data_in_script_found`), 'Select another script', {
                type: 'error'
              });
            }
          },
          error => console.log(error)
        )
      }
    }
  }

  onChangeAutoComplete(control, event) {
    setTimeout(() => {
      control.options = control.autoOptions.filter(option => option.toLowerCase().includes(event.target.value.toLowerCase()));
    }, 100);
  }

  private filterItem(options) {
    return options.reduce((p, d) => {
      if (d['value'].toLowerCase().includes(this.searchInput.toLowerCase())) {
        p.push(d);
      }
      return p;
    }, []);
  }

  onChangeFile($event, control): void {
    control.fileName = $event.target.files[0].name;
    this.readThis($event.target, control);
  }

  uploadClick() {
    let el: HTMLElement = this.myUpload.nativeElement;
    (<HTMLInputElement>document.getElementById('file-input')).value = null;
    el.click();
  }

  clearFormArray(control) {
    const arrayControl = <UntypedFormArray>this.form.get(control.key);
    while (arrayControl.controls.length !== 1) {
      arrayControl.removeAt(0);
      control.properties.splice(0, 1);
    }
  }
  isValidDate(subject) {
    if (subject.match(/((\d{1,2}(-|\/)+){2}(\d{4}){1})|((\d{4}){1}((-|\/)+\d{1,2}){2})|((\d{1,2}(-|\/)\d{4}(-|\/)\d{2}))/)) {
      return true;
    } else {
      return false;
    }
  }
  getColType(columns) {
    let result = [];
    for (const col of columns) {
      if (col.match(/^(\+|-)?\d+$/)) {
        result.push('integer');
      }
      else if (col.match(/^-?\\d{1,19}$/)) {
        result.push('long');
      }
      else if (col.match(/^[0-9]+\.[0-9]*$/)) {
        result.push('float');
      }
      else if (col.match(/^[0-9]$/) || col.match(/^-?[\d.]+(?:e-?\d+)?$/)) {
        result.push('double');
      }
      else if (this.isValidDate(col)) {
        result.push('date');
      } else {
        result.push('string');
      }
    }
    return result;
  }

  copySelectedCols(): void {
    const controlName = this.form.controls['selectedCols'] ||
      this.form.controls['selectedColumns'] ||
      this.form.controls['alterColumns'] ||
      this.form.controls['writerSelectedCols'] ||
      this.form.controls['sandboxWriterSelectedCols'] ||
      this.form.controls['pyw_selectedCols'];
    const isIE = /*@cc_on!@*/false || !!(<any>document).documentMode;
    if (isIE) {
      let blob = new Blob([JSON.stringify(controlName.value)], { type: "application/json" });
      FileSaver.saveAs(blob, "columns.json");
    }
    else {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(controlName.value));
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.setAttribute("href", dataStr);
      dlAnchorElem.setAttribute("download", "columns.json");
      dlAnchorElem.click();
      dlAnchorElem.remove();
    }
  }

  clearSelectedCols(control) {
    const arrayControl = <UntypedFormArray>this.form.get(control.key);
    arrayControl.controls = [arrayControl.controls[0]]
    control.properties = [control.properties[0]]
    arrayControl.controls[0].reset()
  }

  processCSV(fileData, control, self) {
    const data = fileData.split('\n')[0].split(',');
    this.clearFormArray(control);
    const colTypes = this.getColType(fileData.split('\n')[1].split(','));
    for (let ind = 0; ind < data.length; ind++) {
      if (ind !== 0) {
        this.addNewRow(control);
      }
      const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['alterColumns']) || (<UntypedFormArray>self.form.controls['selectedColumns']);
      const faControl = controlName.at(ind) || controlName.at(ind);
      faControl['controls'].name.setValue(data[ind]);
      faControl['controls'].aliasName.setValue(data[ind]);
      faControl['controls'].colType.setValue(colTypes[ind]);
    }
  }

  viewSchema(control, key): void {
    this.dialog.open(SchemaViewerComponent, {
      data: {
        schema: JSON.parse(atob(control.value)),
        fileName: this.form.controls[key + 'FileName'].value
      },
      autoFocus: false
    });
  }

  uploadFile($event, control): void {
    const file: File = $event.target.files[0];
    if ((file.size / 1024 > 2048)) {
      this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.file_Size_must_be_less_than_2_MB`), '', {
        type: 'error'
      });
      return;
    } else {
      const myReader: FileReader = new FileReader();
      const self = this;
      myReader.onloadend = (e) => {
        const result = <string>myReader.result;
        const fileType = result.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
        let fileData: any = atob(result.split(',').pop());
        switch (fileType[1]) {
          case 'application/vnd.ms-excel':
            this.processCSV(fileData, control, self);
            break;
          case 'application/octet-stream':
            this.processCSV(fileData, control, self);
            break;
          case 'text/csv':
            this.processCSV(fileData, control, self);
            break;
          case 'application/json':
            try {
              fileData = JSON.parse(fileData);
            } catch (error) {
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.unsupported_File_Format`), '', { type: 'error' });
            }
            if (fileData?.length) {
              this.clearFormArray(control);
              if (typeof fileData[0] === 'object') {
                for (let i = 0; i < Object.keys(fileData[0]).length; i++) {
                  const item = Object.keys(fileData[0])[i]
                  const dataType = this.getValueType(fileData[0][item]);
                  if (i !== 0) {
                    this.addNewRow(control);
                  }
                  const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['alterColumns'])
                    || (<UntypedFormArray>self.form.controls['selectedColumns']) || (<UntypedFormArray>self.form.controls['writerSelectedCols'])
                    || (<UntypedFormArray>self.form.controls['sandboxWriterSelectedCols']) || (<UntypedFormArray>self.form.controls['pyw_selectedCols']);
                  const faControl = controlName.at(i) || controlName.at(i);
                  faControl['controls'].name.setValue(item);
                  faControl['controls'].aliasName.setValue(item);
                  faControl['controls'].colType.setValue(dataType);
                }
              }
            } else {
              this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.unsupported_File_Format`), '', { type: 'error' });
            }
            break;
          case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
            let reader1 = new FileReader();
            reader1.onloadend = (e) => {
              const data = reader1.result;
              const workbook = XLSX.read(data, { type: 'binary' });
              let sheet = workbook.Sheets[workbook.SheetNames];
              let headers = [];
              let dataTypes = [];
              let range = XLSX.utils.decode_range(sheet['!ref']);
              let C, R = range.s.r; /* start in the first row */
              /* walk every column in the range */
              for (C = range.s.c; C <= range.e.c; ++C) {
                let cell = sheet[XLSX.utils.encode_cell({ c: C, r: R })] /* find the cell in the first row */
                let datacell = sheet[XLSX.utils.encode_cell({ c: C, r: R + 1 })];
                let hdr = "UNKNOWN " + C; // <-- replace with your desired default 
                if (cell && cell.t) {
                  hdr = XLSX.utils.format_cell(cell);
                  dataTypes.push(XLSX.utils.format_cell(datacell));
                  headers.push(hdr);
                }
              }
              this.clearFormArray(control);
              const colTypes = this.getColType(dataTypes);
              for (let ind = 0; ind < headers.length; ind++) {
                if (ind != 0) {
                  this.addNewRow(control);
                }
                const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['alterColumns'])
                  || (<UntypedFormArray>self.form.controls['selectedColumns']) || (<UntypedFormArray>self.form.controls['writerSelectedCols'])
                  || (<UntypedFormArray>self.form.controls['sandboxWriterSelectedCols']) || (<UntypedFormArray>self.form.controls['pyw_selectedCols']);
                const faControl = controlName.at(ind) || controlName.at(ind);
                faControl['controls'].name.setValue(headers[ind]);
                faControl['controls'].aliasName.setValue(headers[ind]);
                faControl['controls'].colType.setValue(colTypes[ind]);
              }
            };
            reader1.readAsBinaryString(file);
            break;
          default:
            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.unsupported_File_Type`), 'Try Again!', {
              type: 'error'
            });
            break;
        }
        this.myInputVariable.nativeElement.value = '';
      };
      myReader.readAsDataURL(file);
    }
  }

  getValueType(value) {
    if (typeof value === 'boolean') {
      return 'boolean';
    }
    else if (typeof value === 'number') {
      return 'integer';
    }
    else if (typeof value === 'object') {
      return 'string';
    }
    else if (value.match(/^-?\\d{1,19}$/)) {
      return 'long';
    }
    else if (value.match(/^[0-9]+\.[0-9]*$/)) {
      return 'float';
    }
    else if (value.match(/^[0-9]$/) || value.match(/^-?[\d.]+(?:e-?\d+)?$/)) {
      return 'double';
    }
    else if (this.isValidDate(value)) {
      return 'date';
    } else {
      return 'string';
    }
  }

  removeFile($event, control): void {
    $event.target.value = '';
    (<HTMLInputElement>document.getElementById('file-input')).value = null;
    control.fileName = '';
    control.value = '';
    this.form.controls[control?.key].setValue('');
    if (this.form.controls['mongodbReaderSchemaFileName']) {
      this.form.controls['mongodbReaderSchemaFileName'].setValue('');
    }
    else if (this.form.controls['AzureWriteTaskSchemaFileName']) {
      this.form.controls['AzureWriteTaskSchemaFileName'].setValue('');
    }
    else if (this.form.controls['esWriterSchemaFileName']) {
      this.form.controls['esWriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['hdfsWriterSchemaFileName']) {
      this.form.controls['hdfsWriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['mongodbWriterSchemaFileName']) {
      this.form.controls['mongodbWriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['jdbcWriterSchemaFileName']) {
      this.form.controls['jdbcWriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['s3WriterSchemaFileName']) {
      this.form.controls['s3WriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['sandboxWriterSchemaFileName']) {
      this.form.controls['sandboxWriterSchemaFileName'].setValue('');
    }
    else if (this.form.controls['lakeWriterSchemaFileName']) {
      this.form.controls['lakeWriterSchemaFileName'].setValue('');
    }
    else if (control.key === 'gcsPrivateFile' && this.form.controls['gcsFileName']) {
      this.form.controls['gcsFileName'].setValue('');
    } else if (control.key === 'gcsWriterSchema' && this.form.controls['gcsWriterSchemaFileName']) {
      this.form.controls['gcsWriterSchemaFileName'].setValue('');
    } else if (this.form.controls['uploadJsonName']) {
      this.form.controls['uploadJsonName'].setValue('');
    } else if (this.form.controls['uploadJsonName']) {
      this.form.controls['uploadJsonName'].setValue('');
    }
    else if (this.form.controls['schemaFileName']) {
      this.form.controls['schemaFileName'].setValue('');
      this.form.controls['schema'].setValue('');
    }
  }

  readThis(inputValue: any, control): void {
    const file: File = inputValue.files[0];
    const myReader: FileReader = new FileReader();
    const self = this;
    myReader.onloadend = (e) => {
      const result = <string>myReader.result;
      control.value = result.substr(result.indexOf('base64,') + 7);
      self.form.controls[control.key].setValue(control.value);
      if (self.form.controls['mongodbReaderSchemaFileName']) {
        self.form.controls['mongodbReaderSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['AzureWriteTaskSchemaFileName']) {
        self.form.controls['AzureWriteTaskSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['esWriterSchemaFileName']) {
        self.form.controls['esWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['hdfsWriterSchemaFileName']) {
        self.form.controls['hdfsWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['mongodbWriterSchemaFileName']) {
        self.form.controls['mongodbWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['jdbcWriterSchemaFileName']) {
        self.form.controls['jdbcWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['s3WriterSchemaFileName']) {
        self.form.controls['s3WriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['sandboxWriterSchemaFileName']) {
        self.form.controls['sandboxWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (self.form.controls['lakeWriterSchemaFileName']) {
        self.form.controls['lakeWriterSchemaFileName'].setValue(control.fileName);
      }
      else if (this.control.key === 'gcsPrivateFile' && self.form.controls['gcsFileName']) {
        self.form.controls['gcsFileName'].setValue(control.fileName);
      } else if (this.control.key === 'gcsWriterSchema' && self.form.controls['gcsWriterSchemaFileName']) {
        self.form.controls['gcsWriterSchemaFileName'].setValue(control.fileName);
      } else if (self.form.controls['uploadJsonName']) {
        self.form.controls['uploadJsonName'].setValue(control.fileName);
      }
      else if (self.form.controls['schemaFileName']) {
        self.form.controls['schemaFileName'].setValue(control.fileName);
      }
      else {
        const fileNameControl = control.key + 'Filename';
        if (self.form.controls[fileNameControl]) {
          self.form.controls[fileNameControl].setValue(control.fileName);
        }
      }
      this.cdr.detectChanges();
    };
    myReader.readAsDataURL(file);
  }
  onListChange(event: any) {
    this.items = this.form.get(this.control.key)['controls'];
    if (event.startIndex === undefined) {
      return;
    }
    this.scrollIndex = event.startIndex;
  }

  copyIngestionSecret() {
    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    if (this.form.controls.hasOwnProperty('ingestionSecret')) {
      selBox.value = this.form.controls.ingestionSecret.value;
    } else if (this.form.controls.hasOwnProperty('webhook_ingestionSecret')) {
      selBox.value = this.form.controls.webhook_ingestionSecret.value;
    } else if (this.form.controls.hasOwnProperty('ws_ingestionSecret')) {
      selBox.value = this.form.controls.ws_ingestionSecret.value;
    }
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);
  }
  copyIngestionId() {
    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    if (this.form.controls.hasOwnProperty('ingestionId')) {
      selBox.value = this.form.controls.ingestionId.value;
    } else if (this.form.controls.hasOwnProperty('ingestionId')) {
      selBox.value = this.form.controls.webhook_ingestionId.value;
    } else if (this.form.controls.hasOwnProperty('ws_ingestionId')) {
      selBox.value = this.form.controls.ws_ingestionId.value;
    }
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);
  }

  setEditorContent(event) {
  }

  addChip(event: MatChipInputEvent): void {
    const input = event.input;
    const value = event.value;
    if (value.trim()) {
      this.form.controls[this.control.key].value.push(value);
      event.value = ""
    }
    if (input) {
      input.value = "";
    }
    if (this.control.key === 'rightColumns' || this.control.key === 'leftColumns') {
      const leftLength = this.form.controls['leftColumns'].value.length
      const rightLength = this.form.controls['rightColumns'].value.length
      const oppCol = this.control.key === 'rightColumns' ? 'Left column' : 'Right column';
      if (leftLength !== rightLength) {
        this.form.controls['rightColumns'].setValidators([Validators.required]);
        this.form.controls['leftColumns'].setValidators([Validators.required]);
        this.columnLengthErr = `${this.control.label} length should be same as ${oppCol}`
      }
    }
  }

  removeChip(value: string): void {
    const index = this.form.controls[this.control.key].value.findIndex(v => v === value);
    if (index >= 0) {
      this.form.controls[this.control.key].value.splice(index, 1);
    }
    if (this.control.key === 'rightColumns' || this.control.key === 'leftColumns') {
      const leftLength = this.form.controls['leftColumns'].value.length
      const rightLength = this.form.controls['rightColumns'].value.length
      const oppCol = this.control.key === 'rightColumns' ? 'Left column' : 'Right column';
      if (leftLength !== rightLength) {
        this.form.controls['rightColumns'].setValidators([Validators.required]);
        this.form.controls['leftColumns'].setValidators([Validators.required]);
        this.columnLengthErr = `${this.control.label} length should be same as ${oppCol}`
      }
    }
  }

  sanitizeAndCombine(input) {
    return input
      .replace(/[^a-zA-Z]/g, '')
      .replace(/\s+/g, '');
  }

  getInputName(event) {
    const hasSpecialCharacters = /[^a-zA-Z0-9\s]/.test(event);
    const hasLeadingOrTrailingSpaces = event !== event.trim();
    if (hasSpecialCharacters) {
      let data = this.sanitizeAndCombine(event)
      return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${data}`)
    } if (hasLeadingOrTrailingSpaces) {
      let data = event.trim()
      return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${data}`)
    }
    else {
      return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${event}`)
    }
  }

}
