import { Component, ElementRef, EventEmitter, inject, Input, NgZone, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { JobEditorService } from '../../editor/job-editor/job-editor.service';
import { HelperService } from '../../../core/helper/helper.service';
import { ActivatedRoute } from '@angular/router';
import { ConfirmDialogComponent } from '../../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import allValues from './chat.interface.json'
import * as xlsx from 'xlsx';
import { SchemaViewerComponent } from '../../editor/workflow-editor/dynamic-form/schema-viewer/schema-viewer.component';
import { JobsService } from '../../service/jobs.service';
import { forkJoin, interval, Subscription, switchMap } from 'rxjs';
import { Store } from '@ngrx/store';
import { ChatState } from '../NgRx/chat-data/chat.reducer';
import { allTasksData, clearTasksData } from '../NgRx/chat-data/chat.action';
import { EditorService } from '../../editor/workflow-editor/editor.service';
import { selectStoreMessage } from '../NgRx/chat-message/message.selector';
import { AppState } from '../NgRx/app.state';
import { ChatRequiredKeysComponent } from './chat-required-keys.component';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { MatOptionSelectionChange } from '@angular/material/core';
declare let $;
@Component({
  selector: 'app-chat-interface',
  templateUrl: './chat-interface.component.html',
  styleUrls: ['./chat-interface.component.css']
})
export class ChatInterfaceComponent implements OnInit, OnDestroy {
  constructor(private jobeditorService: JobEditorService,
    private jobService: JobsService,
    private helperService: HelperService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private store: Store<AppState>,
    private editorService: EditorService
  ) {
    this.requiredKeys = ChatRequiredKeysComponent.getRequiredKeys()
  }
  @Input() jobStatus: boolean = false
  @ViewChild('chatWindow') chatWindow!: ElementRef;
  @ViewChild('uploadChart', { read: ElementRef, static: false }) public myUpload: ElementRef<HTMLElement>;
  @Output() expandScreen = new EventEmitter<boolean>(false)
  @Output() sendMetaData = new EventEmitter<{ taskData: any, metaData: any }>()
  @Output() closePanel = new EventEmitter<boolean>(false)
  @Output() activeteJob = new EventEmitter<boolean>(false)
  @Output() updateJob = new EventEmitter<boolean>(false)
  @Output() clearFlow = new EventEmitter<void>();
  pollingSubscription!: Subscription;

  approve_components: [] = []
  requiredKeys: string[] = []
  components: [] = []
  subcomponents: [] = []
  subchildcomponents: [] = []
  taskIds: [] = []
  parenetSelections: [] = []
  componentsMetaData: Array<any> = [];
  orderMetaData: Array<any> = [];
  componentsGeneration: boolean = false
  recognition: any;
  changeAssistIcon: boolean = false;
  approvedBtn: boolean = false;
  saveBtn: boolean = false;
  subCategoryBtn: boolean = false;
  selectedSubComponentIndex: string = '';
  selectedSubChildComponentIndex: string = '';
  messages: { text?: string, data?: [], sender?: 'user' | 'bot' | 'loader' | 'error' | 'components' | 'messageSuccess' | 'messageProgress' | 'sub_components' | 'sub_child_components' | 'approve_components' | 'useractivate' | 'dynamicMessages' }[] = [];
  userInput: string = '';
  speechSupported: boolean = false
  isExpanded: boolean = false
  sessionId: string = ''
  selectedComponentIndex: number = 0;
  selectedApproveIndex: number | null = null;
  currentElement = 'job_flowchart';
  dateValues = allValues.colTypes
  chartDataTimes = allValues.dateValues
  payloadApprovedData: any[] = []
  compressionCodecValues = allValues.compressionCodec
  gcsSaveModeValues = allValues.gcsSaveMode
  gcsFileFormatValues = allValues.gcsFileFormat
  sandboxWriterFileTypeValues = allValues.sandboxWriterFileType
  formatValues = allValues.format
  orderValues = allValues.order
  sortValues = allValues.sortValues
  joinValues = allValues.joinValues
  writerSaveModeValues = allValues.writerSaveMode
  donebtnState: boolean = false
  isApprovedDisabled: boolean = false;
  isProceedDisabled: boolean = false;
  activateTask: boolean = false;
  isFirstClick: boolean = true
  user_clarification: any = {
    user_selections: {},
    task_ids: {},
    parent_selections: {}
  }
  storedErrorLogs: any[] = []
  currentMessage: string = 'Testing in Development mode is Activated';
  sandboxSearch: string = '';
  filteredSandBoxValues: any[] = [];
  datalakeValues: Array<any> = []
  filteredDatalakeValues: any[] = [];
  filteredDatabaseValues: any[] = [];
  filteredTableValues: any[] = [];
  tableList: Array<any> = [];
  dataBaseNameList: Array<any> = [];
  snackbarService = inject(SnackBarService)
  private fileFormats: string[] = ['fileFormat']
  private readonly allSelectedColumnsKeys: string[] = ['selectedColumns', 'selectedCols', 'mongoWriterSelectedColumns', 'rdbmsWriterSelectedColumns', 's3WriterSelectedColumns', 'gcsSelectedColumns', 'mongoReaderSelectedColumns',
    'rdbmsReaderSelectedColumns', 'esReaderSelectedColumns', 'sandboxWriterSelectedColumns', 'alterColumns']
  private readonly allPartitionKeys: string[] = ['partitionColumns', 'azurePartitionKey', 'writerPartitionKey', 'gcsPartitionKey', 'sandboxReaderSelectedCols']
  private readonly booleanKey = ['multiline', 'inferSchema', 'header', 'joinRowTags', 'isClusterSharded', 'readDir', 'isDateRichTrue', 'isExternal', 'executeOnServer', 'createPartition', 'pushdown', 'enableHiveSync', 'enableTimeTravel']
  sandBoxValues: Array<any> = []
  ngOnInit() {
    const dummyTextarea = document.createElement('textarea');
    if (JSON.parse(localStorage.getItem('approve_done')) === 'approved') {
      // this.isApprovedDisabled = true
    }
    if (JSON.parse(localStorage.getItem('proceed_done')) === 'proceed') {
      // this.isProceedDisabled = true
    }
    if (JSON.parse(sessionStorage.getItem('sub_state')) === 'subcategory_selection_incomplete' || JSON.parse(sessionStorage.getItem('sub_state')) === 'subcategory_selection_required') {
      this.subCategoryBtn = true
    }
    if (JSON.parse(sessionStorage.getItem('approve_state')) === "plan_created") {
      this.approvedBtn = true
    }
    if (JSON.parse(sessionStorage.getItem('final_state')) === 'job_created') {
      this.saveBtn = true
    }
    this.componentsMetaData = this.jobeditorService.getAllJobTasks()
    this.loadChatFromStorage()
    this.onComponentChange()
    this.onComponentChildChange()
    if (sessionStorage.getItem('session_ID') && this.jobStatus) {
      this.getJobLogs(dummyTextarea)
    }
    this.store.select(selectStoreMessage).subscribe((res) => {
      // console.log(res);
    })
  }

  onPortNumberChange(newValue: any, values: any) {
    values['port'].value = newValue.toString();
  }

  listingDefault() {
    const keys = Object.keys(this.subcomponents);
    this.selectedSubComponentIndex = keys[0]
    const firstComponent = this.subcomponents[this.selectedSubComponentIndex];
    if (firstComponent && firstComponent.options.length > 0) {
      firstComponent.selectedOption = firstComponent.options[0];
    }
  }

  listingChildDefault() {
    const keys = Object.keys(this.subchildcomponents);
    this.selectedSubChildComponentIndex = keys[0]
    const firstComponent = this.subchildcomponents[this.selectedSubChildComponentIndex];
    if (firstComponent && firstComponent.options.length > 0) {
      firstComponent.selectedOption = firstComponent.options[0];
    }
  }

  onComponentChange() {
    const comp = this.subcomponents[this.selectedSubComponentIndex];
    if (comp && comp.options.length) {
      comp.selectedOption = comp.options[0];
    }
  }

  onComponentChildChange() {
    const comp = this.subchildcomponents[this.selectedSubChildComponentIndex];
    if (comp && comp.options.length) {
      comp.selectedOption = comp.options[0];
    }
  }

  returnNormalkeys(key: string): boolean {
    let keys = ['fileFormat', 'connectionType', 'driver', 'saveMode', 'sandboxStorageType', 'readUsing', 'writeUsing', 'sandboxReaderStorageType', 'securityType', 'writerFileType', 'partitionBy', 'subcategory', 'hudiQueryType', 'hudiTableWriteType', 'hudiWriteOperation']
    return keys.includes(key)
  }

  onChangeFile($event, control, key): void {
    this.readThis($event.target, key, control);
  }

  uploadClick() {
    let el: HTMLElement = this.myUpload.nativeElement;
    el.click();
  }

  removeFile(control, key): void {
    let schemaKey
    if (key === 'gcsFileName') {
      schemaKey = 'gcsPrivateFile'
    } else {
      schemaKey = key === 'uploadJsonName' ? key.replace('Name', '') : key.replace('FileName', '')
    }
    control[schemaKey] = { value: '', required: control[schemaKey].required || false }
    control[key] = { value: '', required: control[key].required || false }
  }

  viewSchema(control, key): void {
    let schemeKey = control === 'uploadJsonName' ? control.replace('Name', '') : control.replace('FileName', '')
    this.dialog.open(SchemaViewerComponent, {
      data: {
        schema: JSON.parse(atob(key[schemeKey].value)),
        fileName: key[control].value
      },
      autoFocus: false
    });
  }

  trackByKey(index: number, item: any) {
    return item.key;
  }

  keyvalueOrder(a: any, b: any) {
    return 0;
  }

  returnKeys(keyValue: string): boolean {
    let listKeys = ['header', 'zone', 'fileFormat', 'connectionType', 'selectedColumns', 'partitionColumns', 'multiline', 'inferSchema', 'azurePartitionKey', 'selectedCols', 'mongoWriterSelectedColumns', 'rdbmsWriterSelectedColumns',
      'writerPartitionKey', 's3WriterSelectedColumns', 'gcsPartitionKey', 'gcsSelectedColumns', 'mongoReaderSelectedColumns', 'rdbmsReaderSelectedColumns', 'esReaderSelectedColumns', 'sandboxWriterSelectedColumns', 'sandboxReaderSelectedCols',
      'mongodbWriterSchemaFileName', 'mongodbWriterSchema', 'AzureWriteTaskSchema', 'mongodbReaderSchema', 'esWriterSchema', 'hdfsWriterSchema', 'jdbcWriterSchema', 's3WriterSchema', 'schema', 'sandboxWriterSchema', 'gcsPrivateFile', 'gcsWriterSchema',
      'mongodbReaderSchemaFileName', 'AzureWriteTaskSchemaFileName', 'esWriterSchemaFileName', 'hdfsWriterSchemaFileName', 'jdbcWriterSchemaFileName', 's3WriterSchemaFileName', 'schemaFileName', 'sandboxWriterSchemaFileName', 'gcsWriterSchemaFileName',
      'uploadJsonName', 'uploadJson', 'gcsFileName', 'port', 'limit', 'fetchSize', 'joinRowTags', 'isClusterSharded', 'readDir', 'isDateRichTrue', 'isExternal', 'executeOnServer', 'createPartition', 'pushdown',
      , 'driver', 'saveMode', 'sandboxStorageType', 'readUsing', 'writeUsing', 'sandboxReaderStorageType', 'securityType', 'writerFileType', 'partitionBy',
      'compressionCodec', 'gcsSaveMode', 'format', 'writerZone', 'writerSaveMode', 'sandboxReadTaskId', 'saveMode', 'subcategory', 'sandboxReaderTable', 'alterColumns', 'colsToSortWithOrder', 'dateColumns', 'sandboxWriterFileType', 'sandboxWriterSaveMode',
      'customHeader', 'filters', 'joinType', 'joinColumns', 'aggregation', 'formula', 'hostAliases', 'dbName', 'table', 'schema', 'lakeWriterSchemaFileName', 'lakeWriterSchema', 'hudiQueryType', 'hudiTableWriteType', 'hudiWriteOperation', 'enableHiveSync',
      'enableTimeTravel'
    ]
    return listKeys.includes(keyValue)
  }

  returnNumberKeys(key: string): boolean {
    let keys = ['limit', 'fetchSize']
    return keys.includes(key)
  }

  jsonKeys(key: string): boolean {
    let keys = ['uploadJsonName', 'gcsFileName']
    return keys.includes(key)
  }

  threeTypesSupport(key: string): boolean {
    let keys = ['mongodbReaderSchemaFileName', 'AzureWriteTaskSchemaFileName', 'esWriterSchemaFileName', 'hdfsWriterSchemaFileName', 'mongodbWriterSchemaFileName', 'jdbcWriterSchemaFileName', 's3WriterSchemaFileName', 'schemaFileName', 'sandboxWriterSchemaFileName',
      'gcsWriterSchemaFileName', 'lakeWriterSchemaFileName'
    ]
    return keys.includes(key)
  }

  booleanKeys(key): boolean {
    return this.booleanKey.includes(key)
  }

  loadChatFromStorage() {
    const stored = sessionStorage.getItem(this.getStorageKey());
    if (stored) {
      const chatHistory = JSON.parse(stored);
      this.messages = [];
      chatHistory.forEach(event => {
        this.messages.push(event.data);
        if (event.data.sender === 'sub_components') {
          this.subcomponents = event.data.data
          this.listingDefault()
        }
        if (event.data.sender === 'sub_child_components') {
          this.subchildcomponents = event.data.data
          this.listingChildDefault()
        }
      });
    }
  }

  clearChatOnUnload() {
    sessionStorage.removeItem(this.getStorageKey());
  }

  getSessionId(): boolean {
    return sessionStorage.getItem('session_ID') ? false : true
  }

  confirmationDialog(data): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.success) {
        switch (result.action) {
          case 'clear-chat': {
            this.stopPolling()
            this.isProceedDisabled = false
            this.isApprovedDisabled = false
            sessionStorage.removeItem(`${this.getStorageKey()}`)
            sessionStorage.removeItem('session_ID')
            sessionStorage.removeItem('final_state');
            sessionStorage.removeItem('approve_state');
            sessionStorage.removeItem('sub_state');
            localStorage.removeItem('approve_done');
            localStorage.removeItem('proceed_done');
            this.messages = []
            this.selectedApproveIndex = null
          }
        }
      }
    })
  }

  refreshSessionId() {
    const dialogConfiguration = {
      title: 'Confirm',
      content: 'Are you sure you want to clear chat',
      action: 'clear-chat',
      reset: '-',
      showClose: false
    };
    this.confirmationDialog(dialogConfiguration);
  }

  doneBtnJobs(data, msgBox: HTMLTextAreaElement, subData?: 'sub_components') {
    localStorage.setItem('proceed_done', JSON.stringify('proceed'))
    // this.isProceedDisabled = true
    this.donebtnState = true
    let keys = Object.keys(data)
    const payload = keys.map(key => {
      const selectedOpt = data[key].selectedOption ? data[key].selectedOption : data[key].options[0];
      return ` ${selectedOpt} for ${key}`;
    });
    const finalPayload = 'Selected' + payload.join(' and ');
    this.userInput = 'User ' + finalPayload
    Object.keys(data).forEach(key => {
      const item = data[key];
      this.user_clarification.user_selections[key] = data[key].selectedOption ? data[key].selectedOption : data[key].options[0]
    });
    if (this.taskIds) {
      this.user_clarification.task_ids = this.taskIds
    } else {
      delete this.user_clarification.task_ids
    }
    if (this.parenetSelections) {
      this.user_clarification.parent_selections = this.parenetSelections
    } else {
      delete this.user_clarification.parent_selections
    }
    this.sendMessage(msgBox)
    this.messages.map(e => {
      if (e?.sender === subData) {
        e.data = []
        this.selectedSubComponentIndex = null
        this.selectedSubChildComponentIndex = null
      }
      return e
    })
    this.saveChatToStorage()
  }

  stopPolling() {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = undefined;
    }
  }

  getJobLogs(textarea: HTMLTextAreaElement) {
    const jobid = this.route.snapshot.queryParamMap.get('id');
    this.currentMessage = 'Testing in Development mode is Activated';
    const lastMessage = this.messages[this.messages.length - 1];
    if (lastMessage && lastMessage.sender === 'dynamicMessages') {
      lastMessage.text = this.currentMessage;
    } else {
      this.messages.push({ text: this.currentMessage, sender: 'dynamicMessages' });
    }
    this.saveChatToStorage();

    this.pollingSubscription = interval(3000)
      .pipe(
        switchMap(() =>
          forkJoin({
            activeLogs: this.jobService.getJobByActiveLogs(jobid),
            allLogs: this.jobService.getJobByLogs(jobid, 25)
          })
        )
      )
      .subscribe(
        ({ activeLogs, allLogs }) => {
          this.storedErrorLogs = []
          allLogs.data.map((logs: any) => {
            if (logs.logType === 'Error' || logs.logType === 'exception' || logs.logType === 'error') {
              this.storedErrorLogs.push(logs.message)
            }
          })
          if (this.storedErrorLogs.length > 0) {
            let data = JSON.stringify(this.storedErrorLogs)
            this.userInput = data
            this.sendMessage(textarea, false, this.storedErrorLogs)
            this.stopPolling();
          }
          const parsedStatuses = activeLogs['data'].map((item: any) => {
            try {
              return JSON.parse(item.status);
            } catch {
              return { phase: 'Unknown' };
            }
          });

          const hasPending = parsedStatuses.some(s => s.phase === 'Pending');
          const hasRunning = parsedStatuses.some(s => s.phase === 'Running');
          const allSucceeded =
            parsedStatuses.length > 0 &&
            parsedStatuses.every(s => s.phase === 'Succeeded');

          if (hasPending) {
            this.currentMessage = 'Testing in Development mode Pending';
          } else if (hasRunning) {
            this.currentMessage = 'Testing in Development mode Running';
          } else if (allSucceeded) {
            this.currentMessage = 'Testing in Development mode All Jobs Run Successfully';
            this.stopPolling();
          }

          const lastMessage = this.messages[this.messages.length - 1];
          if (lastMessage && lastMessage.sender === 'dynamicMessages') {
            lastMessage.text = this.currentMessage;
          } else {
            this.messages.push({ text: this.currentMessage, sender: 'dynamicMessages' });
          }

          this.saveChatToStorage();
        },
        (error) => console.error('Error fetching job logs:', error)
      );
  }





  activateJob(textarea: HTMLTextAreaElement) {
    if (this.isFirstClick) {
      this.activeteJob.emit(true)
      this.isFirstClick = false
    }
    this.activateTask = !this.activateTask
    this.getJobLogs(textarea)
  }

  private getComJobPayload(): any[] | null {
    const raw = sessionStorage.getItem('com.job');
    if (!raw || raw === 'null' || raw === 'W10=') return null; // empty / []
    try {
      const decoded = JSON.parse(atob(raw)); // base64 -> string -> object
      if (!Array.isArray(decoded) || decoded.length === 0) return null;
      const components = decoded.map((item: any, idx: number) => {
        const id = item?.id ?? `component_${idx + 1}`;
        const name =
          item?.data?.uiJson?.data?.type?.name ??
          item?.data?.data?.taskName ??
          '';
        const task_id = item?.data?.data?.taskId ?? '';
        const values = item?.data?.data?.taskMetaData ?? {};
        if (values.colsToSortWithOrder) {
          const sortKey = Object.entries(values.colsToSortWithOrder).map(([key, value]) => ({
            sortKey: key,
            order: value
          }))
          values.colsToSortWithOrder = {}
          values.colsToSortWithOrder = sortKey
        } if (values.leftColumns || values.rightColumns) {
          const left = values.leftColumns ?? [];
          const right = values.rightColumns ?? [];
          const joinColumns = [];
          const maxLength = Math.max(left.length, right.length);
          for (let i = 0; i < maxLength; i++) {
            joinColumns.push({
              leftColumns: left[i] ?? "",
              rightColumns: right[i] ?? ""
            });
          }
          values.joinColumns = joinColumns;
          delete values.leftColumns;
          delete values.rightColumns;
        }
        if (values.connectionType === 'connectionString' && values.mongoWriterConnectionString !== '') {
          this.removeKeys(values, ['host', 'port', 'userName', 'password']);
        } if (values.connectionType === 'srv') {
          this.removeKeys(values, ['port']);
        }
        for (const key of this.fileFormats) {
          if (values[key]) {
            const transformed = this.transformFileFormats(values[key]);
            Object.assign(values, transformed);
          }
        }
        for (const key of this.allSelectedColumnsKeys) {
          if (values.hasOwnProperty(key)) {
            const val = values[key];
            if (!Array.isArray(val) || val.length === 0) {
              values['selectedColumns'] = [{ name: '', aliasName: '', colType: '' }];
              if (key !== 'selectedColumns') {
                for (const key in values) {
                  if (this.allSelectedColumnsKeys.includes(key) && key !== 'selectedColumns') {
                    delete values[key];
                  }
                }
              }
            }
          }
        }
        for (const key of this.allPartitionKeys) {
          if (values.hasOwnProperty(key)) {
            const val = values[key];
            if (!Array.isArray(val) || val.length === 0) {
              values['partitionColumns'] = [{ name: '' }];
              if (key !== 'partitionColumns') {
                for (const key in values) {
                  if (this.allPartitionKeys.includes(key) && key !== 'partitionColumns') {
                    delete values[key];
                  }
                }
              }
            }
          }
        }
        let esNodeValue;
        if (values.hasOwnProperty('esNode')) {
          esNodeValue = values['esNode'];
          delete values['esNode'];
        }
        const component: any = { name, task_id, values };
        if (esNodeValue !== undefined && esNodeValue && typeof esNodeValue === 'object' && !Array.isArray(esNodeValue)) {
          Object.assign(values, esNodeValue);
        }
        return component;
      });
      const hasContent = components.some(c =>
        c.name || c.task_id || (c.values && Object.keys(c.values).length > 0)
      );
      return hasContent ? components : null;
    } catch {
      return null;
    }
  }

  private removeKeys(obj: any, keys: string[]) {
    keys.forEach(k => delete obj[k]);
  }

  transformFileFormats(fileFormat: any): any {
    if (!fileFormat || typeof fileFormat !== 'object') return fileFormat;
    const keys = Object.keys(fileFormat);
    const formatKey = keys.find(k => k.startsWith('fileType') || k.startsWith('dataType'));
    if (!formatKey) return fileFormat;
    const transformed: any = { fileFormat: formatKey };
    for (const [key, value] of Object.entries(fileFormat)) {
      if (key !== formatKey) {
        if (value === "true") transformed[key] = true;
        else if (value === "false") transformed[key] = false;
        else transformed[key] = value;
      }
    }
    return transformed;
  }

  convertToNormarlType(type: string): string {
    if (type === 'fileTypeCSV') {
      return type = 'csv'
    }
    else if (type === 'dataTypeJson') {
      return type = 'json'
    }
    else if (type === 'fileTypeParquet') {
      return type = 'parquet'
    }
    else if (type === 'dataTypeAvro') {
      return type = 'avro'
    } else {
      return type
    }
  }

  sendMessage(textarea: HTMLTextAreaElement, passtheValues = false, dynamicValues = []) {
    this.selectedApproveIndex = null
    // this.chartInterface.clearData();
    this.sessionId = ''
    if (sessionStorage.getItem('session_ID')) {
      this.sessionId = sessionStorage.getItem('session_ID')
    } else {
      this.sessionId = this.helperService.getUniqueId()
      sessionStorage.setItem('session_ID', this.sessionId)
    }
    if (!this.userInput.trim()) return;
    this.messages.push({ text: this.userInput, sender: 'user' });
    const inputMsg = this.userInput;
    this.userInput = '';
    this.messages.push({ sender: 'loader' });
    if (passtheValues) {
      const loader = this.messages.findIndex(m => m.sender === 'loader');
      this.messages.push({ text: 'Do you want to Activate the Job in Development Mode?', sender: 'useractivate' });
      if (loader !== -1) {
        this.messages.splice(loader, 1);
      }
    }
    this.scrollToBottom();
    this.saveChatToStorage();
    // const comJobPayload = this.getComJobPayload();
    const extras: any[] = [];
    if (dynamicValues && dynamicValues.length) extras.push(dynamicValues);
    if (this.payloadApprovedData && this.payloadApprovedData.length) extras.push(this.payloadApprovedData);
    const comJobPayload = this.getComJobPayload();
    if (comJobPayload && comJobPayload.length) {
      extras.push(comJobPayload);
    }
    const user_query = extras.length > 0 ? extras.map(e => JSON.stringify(e)).join(' ') : {}
    let option: any = {
      session_id: this.sessionId
    }
    if (this.donebtnState) {
      option['user_clarification'] = this.user_clarification
    }
    if (comJobPayload && comJobPayload.length) {
      option['existing_flow'] = {
        components: comJobPayload
      };
    }
    let data: any = {
      user_query: inputMsg,
      type: 'job_assist',
      json_schema: '',
      options: option,
      connector_id: ''
    };
    if (this.donebtnState) {
      // data['additional_params'] = this.dynamicParams
    }
    this.donebtnState = false
    if (!passtheValues) {
      this.jobeditorService.getMetaData(data).subscribe((res) => {
        this.taskIds = [];
        this.parenetSelections = []
        this.payloadApprovedData = []
        const loaderIndex = this.messages.findIndex(m => m.sender === 'loader');
        if (res.status === 'success') {
          if (res.processed_text.status === 'subcategory_selection_incomplete' || res.processed_text.status === 'subcategory_selection_required') {
            sessionStorage.setItem('sub_state', JSON.stringify(res.processed_text.status))
            this.subcomponents = res.processed_text.subcategory_selections
            this.subchildcomponents = res.processed_text.subcategory_selections
            this.taskIds = res.processed_text.task_ids
            this.parenetSelections = res?.processed_text?.parent_selections
            if (!(res?.processed_text?.parent_selections)) {
              this.listingDefault()
            } else {
              this.listingChildDefault()
            }
            this.messages.push({
              sender: 'messageProgress',
              text: res.processed_text.message,
            });
            if (res?.processed_text?.parent_selections) {
              this.messages.push({
                sender: 'sub_child_components',
                data: this.subchildcomponents
              })
            } else {
              this.messages.push({
                sender: 'sub_components',
                data: this.subchildcomponents.length > 0 ? [] : this.subcomponents
              })
            }
            this.subCategoryBtn = true
          }
          if (res.processed_text.status === 'plan_created') {
            sessionStorage.setItem('approve_state', JSON.stringify(res.processed_text.status))
            this.messages.push({
              sender: 'messageSuccess',
              text: res.processed_text.message,
            });
            this.approve_components = res.processed_text.plan.components.map(component => {
              let partitionCol = ['azurePartitionKey', 'writerPartitionKey', 'gcsPartitionKey', 'sandboxReaderSelectedCols']
              let selectedCol = ['selectedCols', 'mongoWriterSelectedColumns', 'rdbmsWriterSelectedColumns', 's3WriterSelectedColumns', 'gcsSelectedColumns', 'mongoReaderSelectedColumns',
                'rdbmsReaderSelectedColumns', 'esReaderSelectedColumns', 'sandboxWriterSelectedColumns']
              const partitionMatchKey = partitionCol.find(key => component.values.hasOwnProperty(key))
              if (partitionMatchKey) {
                component.values['partitionColumns'] = component.values[partitionMatchKey]
                delete component.values[partitionMatchKey]
              }
              const selectedMatchKey = selectedCol.find(key => component.values.hasOwnProperty(key))
              if (selectedMatchKey) {
                component.values[''] = component.values[selectedMatchKey]
                delete component.values[selectedMatchKey]
              }
              component = { ...component, values: { ...component.values } }
              const fileType = this.convertToNormarlType(component.values.fileFormat)
              const updatedValues: any = {};
              Object.keys(component.values).forEach(key => {
                const value = component.values[key];
                if (key === 'sandboxReadTaskId') {
                  this.sandBoxValues = []
                  let request = {
                    path: '',
                    method: '',
                    body: {
                      datasourcetype: '',
                      token: ''
                    }
                  }
                  request.path = '/files/getSandboxDatasetByType';
                  request.method = 'post';
                  request.body = {
                    datasourcetype: fileType,
                    // token: 'eyJzZXNpb25WYWxpZGF0ZSI6IiIsImRhdGUiOiIiLCJ1c2VyIjoiMjM3Nzc5NTAxNTNfMiIsImFjdGl2ZVNlc3Npb24iOjMsInNwYWNlIjoiNDYyNSIsInVzZXJTZXNzaW9uIjoyLCJhbGciOiJIUzI1NiIsInppcCI6IkdaSVAifQ.H4sIAAAAAAAAADWTyRJzWABG3yXr9hfX3DvEGMSYhM0tBDFEcF1CV797Z9Nn-e1O1Xf-ObVLc_r7BGie50WWpFgagtNfJ4Tz31ru1ivXi-baWGZ8mJTbmMgcxrFQTM7snll4k5rK_2MwyJT-R79HNCByRz4b8FvAzzYqiqUMWQz6qMQgfA8AXe7Tua3Di5Dq4qKCZr3AY0tCaaC3jaYEjxeHgWoW19SSz6EVYZ4IqMhq2HOblWKtCPahC0TVrNwMGjvqQvLcktqZENj67i52TF6vHpQ_fNU32vrAKyfvxkDUznwkNUjFz3mq5yLcTZUSB7UI_FdzU_bmCPwsGQ1Gzm5JzMbg_dom5n3xw0R_RRqpMAiVQAvh209bfY--ltqXI-OFCPNt1NfaQowZyO2-vxPpot-nZVH0-tvXDGIiO56o1c_Ybn-Urjzb-2zp5s5So7MFizKdbxSthczrQdyqiy4ZVPSqc_7TpzZtRY9I5SPA14NzTZ_c3VZ5x9SxoCCQUDqWx6UB5aA5QuW9J0zeOUrWDT85HlMzF7NLZWVFZRV-o49gkPBqLK1jYSWTplDxW0V9yF09bHB4-xbZdCY7iqZ7xhBYBrrXNeSU6vJdH9UHZf40ciSaneArLEW-K1nUe_KTXqYgWknwfmpiN_JPd5m5bScgRpcQtGpKE3zbXXlfXg-yhV4p3swCTzS1xusr4CJuNIaLRJV9SNyOVQv4vBHMqSd6-LxgNnkMDd7xY9hzthgqUNG37w7BFfGMnW1GQFCyrabVOPNNWtPlVOvuTxXDWPoSgvTSzisDGHXctfKplZ1-7BXcvJa56rPt-7-z_vEhS7y8ZIqNUhIoHNyUjYxXNnM0Z-paVKK884LDXA4n-VXRIPSrguEAe_r3Py2SfjQ6AwAA.KM25Ty7NSqxitzKbNkl_XkFnd9I8ygeOxVfCUwk--80' 
                    token: sessionStorage.getItem('bvz_token')
                  };
                  this.editorService.getSandbox(request).subscribe((res) => {
                    res.sandboxDatasets.map(item => {
                      this.sandBoxValues.push({
                        name: item.name,
                        id: item.id,
                        properties: item?.properties
                      })
                    });
                  })
                  updatedValues[key] = {
                    value: value,
                    required: true
                  };
                }
                else if (key === 'schema') {
                  this.datalakeValues = []
                  let request = {
                    body: {}
                  }
                  request.body = { method: 'POST', data: { assetType: 'datalake' } };
                  this.editorService.getBucketNames(request).subscribe((result) => {
                    const lineages = JSON.parse(result?.Lineages)
                    lineages.map(item => {
                      this.datalakeValues.push({
                        name: item.asset,
                        id: item.uRefId,
                        key: item.id.toString()
                      })
                    });
                  })
                  updatedValues[key] = {
                    value: value,
                    required: true
                  };
                }
                else if (Array.isArray(value) || this.returnNormalkeys(key) || this.booleanKeys(key)) {
                  updatedValues[key] = {
                    value: value,
                    required: false
                  };
                }
                else {
                  // const isRequired1 = this.requiredKeys.includes(key) && value !== '' && value !== null && value !== undefined;
                  // const isRequired = this.requiredKeys.includes(key) && typeof value === 'string' && value.startsWith('sample_')
                  const isRequired1 = value !== '' && value !== null && value !== undefined;
                  const isRequired = typeof value === 'string' && value.startsWith('sample_')
                  if (isRequired) {
                    updatedValues[key] = {
                      value: '',
                      required: isRequired
                    };
                  } else if (isRequired1) {
                    updatedValues[key] = {
                      value: value,
                      required: isRequired1
                    }
                  } else {
                    updatedValues[key] = {
                      value: value,
                      required: isRequired
                    };
                  }
                }
              });
              return {
                ...component,
                values: updatedValues
              };
            });
            this.messages.push({
              sender: 'approve_components',
              data: this.approve_components,
            });
            this.approvedBtn = true
          }
          if (res.processed_text.status === 'job_created') {
            sessionStorage.setItem('final_state', JSON.stringify(res.processed_text.status))
            // this.components = res.processed_text.job_configuration.job.components
            // this.messages.push({
            //   sender: 'components',
            //   data: this.components,
            // });
            this.saveBtn = true;
          }
          if (res?.processed_text?.error) {
            this.messages.push({ text: res.processed_text.error, sender: 'error' });
          }
          if (res.processed_text.needs_clarification) {
            this.messages.push({
              text: res.processed_text.questions,
              sender: 'bot'
            });
          }
          if (res?.processed_text?.plan) {
            this.orderMetaData = res.processed_text.plan.components
          }
        }
        if (loaderIndex !== -1) {
          this.messages.splice(loaderIndex, 1);
        }
        this.scrollToBottom();
        this.saveChatToStorage();
      });
    }
    this.isMultiLine = false
    textarea.style.height = 'auto';
    textarea.style.overflowY = 'hidden';
    textarea.style.marginBottom = '0px';
    this.user_clarification['user_selections'] = {}
    this.user_clarification['task_ids'] = {}
    this.payloadApprovedData = []
  }

  onSandboxSelect(msg: any, selectedId: any, key: string) {
    let sandboxName
    let sandboxDetails
    const selectedItem = this.sandBoxValues.find(item => {
      sandboxName = ''
      sandboxDetails = ''
      sandboxDetails = JSON.parse(item.properties)
      sandboxName = sandboxDetails.filename
      return item.id === selectedId
    });
    if (!selectedItem) return;
    if (key === 'sandboxReadTaskId') {
      msg['sandboxReadTaskId'] = {
        required: true,
        value: selectedItem.id
      }
    }
    msg['sandboxReaderTable'] = {
      required: true,
      value: sandboxName
    }
  }

  loadDatabases(dbId: string, msg?: any) {
    this.dataBaseNameList = []
    this.tableList = []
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
          lineages.forEach(item => {
            const obj = {
              name: item.asset,
              id: item.uRefId,
              key: item.id.toString()
            };
            this.dataBaseNameList.push(obj);
            this.filteredDatabaseValues.push(obj);
          });
        }
        else {
          this.snackbarService.open('No databases available. Please select another project.', 'Select another project', { type: 'error' });
        }
      },
      (error) => {
        return
      }
    )
  }

  loadTables(dbId: string) {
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
        lineages.forEach(item => {
          const obj = {
            name: item.asset,
            id: item.uRefId,
            key: item.id.toString()
          };
          this.tableList.push(obj);
          this.filteredTableValues.push(obj);
        });
      } else {
        this.snackbarService.open(
          'No tables available. Please select another database.',
          'Close',
          { type: 'error' }
        );
      }
    });
  }

  onDatabaseSelect(msg: any, currentObj: any, key: string, event: MatOptionSelectionChange) {
    if (event.isUserInput && event.source.selected) {
      if (key === 'dbName') {
        msg['dbName'] = {
          required: true,
          value: currentObj.id
        }
      }
      this.saveChatToStorage()
      this.loadTables(currentObj.key)
    }
  }

  onTableSelect(msg: any, currentObj: any, key: string, event: MatOptionSelectionChange) {
    if (event.isUserInput && event.source.selected) {
      if (key === 'table') {
        msg['table'] = {
          required: true,
          value: currentObj.id
        }
      }
      this.saveChatToStorage()
    }
  }

  onDatalekeSelect(msg: any, currentObj: any, key: string, event: MatOptionSelectionChange) {
    if (event.isUserInput && event.source.selected) {
      if (key === 'schema') {
        msg['schema'] = {
          required: true,
          value: currentObj.id
        }
      }
      this.saveChatToStorage()
      this.loadDatabases(currentObj.key, msg)
    }
  }

  get isApproveDisabled(): boolean {
    return (
      !this.isAllRequiredFieldsFilled(this.messages) ||
      this.selectedApproveIndex === undefined ||
      this.selectedApproveIndex === null
    );
  }


  onSearchSandbox(text: string, type?: string) {
    if (type === 'sandboxReadTaskId') {
      text = text.toLowerCase();
      if (text === '') {
        this.filteredSandBoxValues = [...this.sandBoxValues]
      } else {
        this.filteredSandBoxValues = this.sandBoxValues.filter(item =>
          item.name.toLowerCase().includes(text)
        );
      }
    }
    if (type === 'schema') {
      text = text.toLowerCase();
      if (text === '') {
        this.filteredDatalakeValues = [...this.datalakeValues]
      } else {
        this.filteredDatalakeValues = this.datalakeValues.filter(item =>
          item.name.toLowerCase().includes(text)
        );
      }
    }
    if (type === 'dbName') {
      text = text.toLowerCase();
      if (text === '') {
        this.dataBaseNameList = [...this.filteredDatabaseValues]
      } else {
        this.dataBaseNameList = this.filteredDatabaseValues.filter(item =>
          item.name.toLowerCase().includes(text)
        );
      }
    }
    if (type === 'table') {
      text = text.toLowerCase();
      if (text === '') {
        this.tableList = [...this.filteredTableValues]
      } else {
        this.tableList = this.filteredTableValues.filter(item =>
          item.name.toLowerCase().includes(text)
        );
      }
    }
  }


  isAllRequiredFieldsFilled(msg: any): boolean {
    if (!msg?.data || !Array.isArray(msg.data)) return false;
    for (const component of msg.data) {
      const values = component?.values;
      if (!values) continue;
      for (const key of Object.keys(values)) {
        const val = values[key];
        if (Array.isArray(val) || this.returnNormalkeys(key)) continue;
        if (val?.required) {
          if (val.value === null || val.value === undefined || (typeof val.value === 'string' && val.value.trim() === '')) {
            return false;
          }
        }
      }
    }
    return true;
  }

  approvedBtnJobs(textarea: HTMLTextAreaElement, allData: any[], type?: 'sub_components') {
    this.clearFlow.emit()
    this.payloadApprovedData = []
    allData['data'].filter((e) => {
      this.payloadApprovedData.push(e.values)
    })
    this.userInput = 'Approved'
    // this.chartInterface.setChartdata(this.componentsMetaData, this.orderMetaData)
    this.store.dispatch(allTasksData({
      taskData: this.componentsMetaData,
      metaData: this.orderMetaData
    }))
    setTimeout(() => {
      this.generateCharts(allData)
    }, 900);
    this.sendMessage(textarea, true, allData)
    localStorage.setItem('approve_done', JSON.stringify('approved'))
    this.isApprovedDisabled = true;
    setTimeout(() => {
      this.messages.map(e => {
        if (e?.sender === type) {
          e.data = []
          this.selectedApproveIndex = null
        }
        return e
      })
      this.saveChatToStorage()
    }, 2500);
  }

  partitionKey(key: string): boolean {
    let keys = ['partitionColumns', 'azurePartitionKey', 'writerPartitionKey', 'gcsPartitionKey', 'sandboxReaderSelectedCols']
    return keys.includes(key)
  }

  selectedColumns(key: string): boolean {
    return this.allSelectedColumnsKeys.includes(key)
  }

  readThis(inputValue: any, control, key): void {
    let schemaKey
    if (key === 'gcsFileName') {
      schemaKey = 'gcsPrivateFile'
    } else {
      schemaKey = key === 'uploadJsonName' ? key.replace('Name', '') : key.replace('FileName', '');
    }
    const file: File = inputValue.files[0];
    const myReader: FileReader = new FileReader();
    const self = this;
    myReader.onloadend = (e) => {
      const result = <string>myReader.result;
      control[schemaKey].value = result.substr(result.indexOf('base64,') + 7);
      control[key].value = file.name
    }
    myReader.readAsDataURL(file);
  }

  closeChatpanel() {
    this.closePanel.emit(true)
  }


  getKeys(obj: any): string[] {
    return Object.keys(obj);
  }

  formatValue(value: any): string {
    if (Array.isArray(value)) {
      return value.length ? value.join(', ') : '[]';
    }
    return value || '';
  }

  autoResize(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    if (this.userInput === '') {
      textarea.style.height = textarea.scrollHeight + 'px';
      textarea.style.overflowY = 'hidden';
      textarea.style.marginBottom = '0px'
      this.isMultiLine = false
      return
    } else if (textarea.scrollHeight >= 144) {
      textarea.style.height = '150px';
      textarea.style.overflowY = 'auto';
      textarea.style.marginBottom = '22px'
      this.isMultiLine = true
      return
    } else if (textarea.scrollHeight > 25 && textarea.scrollHeight <= 143 || (!this.isExpanded && textarea.scrollWidth > 306) || (this.isExpanded && textarea.scrollWidth > 1061)) {
      this.isMultiLine = true;
      textarea.style.height = textarea.scrollHeight + 20 + 'px';
      return
    } else {
      textarea.style.height = textarea.scrollHeight + 'px';
      textarea.style.overflowY = 'hidden';
      textarea.style.marginBottom = '0px'
      this.isMultiLine = false
      return
    }
  }

  private scrollToBottom() {
    try {
      setTimeout(() => {
        const chat = this.chatWindow.nativeElement;
        chat.scrollTop = chat.scrollHeight;
      }, 0);
    } catch (err) { }
  }

  startSpeechRecognition() {

  }

  message: string = '';
  isMultiLine: boolean = false;

  autoGrow(textarea: HTMLTextAreaElement): void {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
    this.isMultiLine = textarea.scrollHeight > textarea.clientHeight;
  }

  expandtoFullScreen() {
    this.isExpanded = !this.isExpanded
    this.expandScreen.emit(this.isExpanded)
    setTimeout(() => {
      const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
      if (textarea) {
        this.autoResize({ target: textarea } as any);
      }
    }, 0);
  }

  onKeyDown(event: KeyboardEvent, msgBox: HTMLTextAreaElement) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage(msgBox);
    }
  }

  onPaste(event: ClipboardEvent) {
    // event.preventDefault(); // stop default paste behavior
    // const pastedText = event.clipboardData?.getData('text') ?? '';
    // // replace newlines with spaces so it won’t break into multiple lines
    // const singleLineText = pastedText.replace(/\r?\n|\r/g, ' ');

    // const textarea = event.target as HTMLTextAreaElement;
    // const start = textarea.selectionStart;
    // const end = textarea.selectionEnd;

    // // insert text at cursor position
    // textarea.setRangeText(singleLineText, start, end, 'end');

    // // update ngModel manually
    // this.userInput = textarea.value;
  }
  getStorageKey() {
    let jobId = this.route.snapshot.queryParamMap.get('id');
    let sessionId = sessionStorage.getItem('session_ID')
    return `chat_${jobId}_${sessionId}`;
  }


  saveChatToStorage() {
    const chatHistory: any[] = [];
    this.messages.forEach(chatHistoryData => {
      chatHistory.push({ data: chatHistoryData });
    });
    sessionStorage.setItem(this.getStorageKey(), JSON.stringify(chatHistory))
  }

  generateCharts(metaDataValues: any[]) {
    let operatorId = ''
    let metaData
    let sendMetaDataTriggered = false;
    const flowchartJSON = sessionStorage.getItem('ui.flowchart');
    const flowchart = JSON.parse(flowchartJSON);
    for (const operatorKey in flowchart.operators) {
      if (flowchart.operators.hasOwnProperty(operatorKey)) {
        operatorId = flowchart.operators[operatorKey];
        const title = operatorId['properties'].title;
        const taskData = this.generateSelectedTaskData(operatorKey, title);
        metaData = metaDataValues['data'].find(
          (jobData) => jobData['task_id'] === taskData.data.type.taskId
        );
        if (metaData) {
          this.sendMetaData.emit({ taskData, metaData });
          sendMetaDataTriggered = true;
        }
      }
    }
    if (sendMetaDataTriggered) {
      this.updateJob.emit(true);
    }
  }

  generateSelectedTaskData(operatorId, titleName) {
    let selectSuccess = true
    const $flowchart = $('#' + this.currentElement);
    const flowchartObject = $flowchart.flowchart('getData');
    const inputComponents = [];
    const outputComponents = [];
    for (const [k1, v1] of Object.entries(flowchartObject.links)) {
      if (v1['toOperator'] === operatorId) {
        const operatorData = $flowchart.flowchart('getOperatorData', v1['fromOperator']).type;
        inputComponents.push({
          key: v1['fromOperator'],
          value: operatorData.name || operatorData.taskName
        });
      }
      if (v1['fromOperator'] === operatorId) {
        const operatorData = $flowchart.flowchart('getOperatorData', v1['toOperator']).type;
        outputComponents.push({
          key: v1['toOperator'],
          value: operatorData.name || operatorData.taskName
        });
      }
    }
    return {
      id: operatorId,
      title: titleName,
      data: $flowchart.flowchart('getOperatorData', operatorId),
      misc: {
        inputComponents: inputComponents,
        outputComponents: outputComponents
      },
      onReturn: (result) => {
        selectSuccess = result;
      }
    }
  }

  ngOnDestroy(): void {
    this.stopPolling()
  }

  getKey(key: string): string {
    let value;
    switch (key) {
      case 'schema':
        value = 'Schema';
        break;
      case 'dbName':
        value = 'Database Name';
        break;
      case 'filters':
        value = 'Filters';
        break;
      case 'writeUsing':
        value = 'Write Using';
        break;
      case 'accountKey':
        value = 'Shared Access Signature / Account Key / Client Secret';
        break;
      case 'clientID':
        value = 'Client ID';
        break;
      case 'tenantID':
        value = 'Tenant ID';
        break;
      case 'accountName':
        value = 'Account Name';
        break;
      case 'container':
        value = 'Container';
        break;
      case 'blobName':
        value = 'Blob Name';
        break;
      case 'AzureWriteTaskSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'lakeWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'AzureWriteTaskSchema':
        value = 'Private Key File';
        break;
      case 'lakeWriterSchema':
        value = 'Private Key File';
        break;
      case 'esIndexId':
        value = 'ES Index Id';
        break;
      case 'esResourceType':
        value = 'ES Resource Type';
        break;
      case 'mappingId':
        value = 'Mapping Id';
        break;
      case 'esWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'esWriterSchema':
        value = 'Private Key File';
        break;
      case 'esWriterUser':
        value = 'Username';
        break;
      case 'esWriterPassword':
        value = 'Password';
        break;
      case 'table':
        value = 'Table';
        break;
      case 'zone':
        value = 'Region';
        break;
      case 'hdfsWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'hdfsWriterSchema':
        value = 'Private Key File';
        break;
      case 'connectionType':
        value = 'Connection Type';
        break;
      case 'connectionString':
        value = 'Shared Access Signature';
        break;
      case 'databaseName':
        value = 'Database Name';
        break;
      case 'collectionName':
        value = 'Collection Name';
        break;
      case 'compositeKey':
        value = 'Composite Keys [*keys separated by comma (,)]';
        break;
      case 'params':
        value = 'Additional Parameters';
        break;
      case 'mongodbWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'mongodbWriterSchema':
        value = 'Private Key File';
        break;
      case 'mongodbReaderSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'mongodbReaderSchema':
        value = 'Private Key File';
        break;
      case 'mongodbReaderPartitionColumn':
        value = 'Partition Column';
        break;
      case 'isClusterSharded':
        value = 'Cluster Sharded?';
        break;
      case 'mongoReaderConnectionString':
        value = 'Connection String';
        break;
      case 'driver':
        value = 'Driver';
        break;
      case 'tableName':
        value = 'Table Name';
        break;
      case 'snowflakeWareHouse':
        value = 'Snowflake Warehouse';
        break;
      case 'snowflakeSchema':
        value = 'Snowflake Schema';
        break;
      case 'snowflakeRole':
        value = 'Snowflake Role';
        break;
      case 'sortColumn':
        value = 'Sort Column';
        break;
      case 'jdbcWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'jdbcWriterSchema':
        value = 'Private Key File';
        break;
      case 'ddlQuery':
        value = 'Query';
        break;
      case 's3WriterBucketName':
        value = 'Bucket Name';
        break;
      case 'writerS3AccessKey':
        value = 'Access Key';
        break;
      case 'writerS3SecretKey':
        value = 'Secret Key';
        break;
      case 'writerTable':
        value = 'Path';
        break;
      case 'writerZone':
        value = 'Region';
        break;
      case 'writerFileType':
        value = 'File Type ';
        break;
      case 's3WriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 's3WriterSchema':
        value = 'Private Key File';
        break;
      case 'writerSaveMode':
        value = 'Save Mode';
        break;
      case 'sandboxStorageType':
        value = 'Storage Type';
        break;
      case 'sandboxWriterFileType':
        value = 'File Type';
        break;
      case 'sandboxWriterDisplayName':
        value = 'Display Name';
        break;
      case 'sandboxWriterTable':
        value = 'Sandbox File';
        break;
      case 'sandboxWriterSaveMode':
        value = 'Save Mode';
        break;
      case 'sandboxWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'sandboxWriterSchema':
        value = 'Private Key File';
        break;
      case 'sandboxReaderStorageType':
        value = 'Storage Type';
        break;
      case 'sandboxReaderSeparator':
        value = 'Separator';
        break;
      case 'sandboxReaderNetworkPath':
        value = 'Sandbox Folder Path';
        break;
      case 'sandboxReaderQuery':
        value = 'Query';
        break;
      case 'sandboxReadTaskId':
        value = 'Sandbox Name';
        break;
      case 'sandboxReaderTable':
        value = 'Sandbox File';
        break;
      case 'topicName':
        value = 'Topic Name';
        break;
      case 'isExternal':
        value = 'Connect External Kafka';
        break;
      case 'bootstrapServers':
        value = 'External Bootstrap Servers';
        break;
      case 'config':
        value = 'Config';
        break;
      case 'securityType':
        value = 'Security Type';
        break;
      case 'trustStoreLocation':
        value = 'Trust Store Location';
        break;
      case 'trustStorePassword':
        value = 'Trust Store Password';
        break;
      case 'keyStoreLocation':
        value = 'Key Store Location';
        break;
      case 'keyStorePassword':
        value = 'Key Store Password';
        break;
      case 'sslKeyPassword':
        value = 'SSL Key Password';
        break;
      case 'hostAliases':
        value = 'Host Aliases';
        break;
      case 'ip':
        value = 'IP';
        break;
      case 'hostnames':
        value = 'Host Names';
        break;
      case 'gcsFileName':
        value = 'Secret File';
        break;
      case 'gcsPrivateFile':
        value = 'Private Key File';
        break;
      case 'gcsPath':
        value = 'Path';
        break;
      case 'gcsBucketName':
        value = 'BucketName';
        break;
      case 'gcsSaveMode':
        value = 'Save Mode';
        break;
      case 'gcsFileFormat':
        value = 'File Type';
        break;
      case 'gcsWriterSchemaFileName':
        value = 'Schema File Name';
        break;
      case 'gcsWriterSchema':
        value = 'Private Key File';
        break;
      case 'host':
        value = 'Host IP Address';
        break;
      case 'port':
        value = 'Port';
        break;
      case 'userName':
        value = 'Username';
        break;
      case 'password':
        value = 'Password';
        break;
      case 'saveMode':
        value = 'Save Mode';
        break;
      case 'format':
        value = 'File Format ';
        break;
      case 'readUsing':
        value = 'Read Using';
        break;
      case 'secretKey':
        value = 'Secret Key';
        break;
      case 'principalsecret':
        value = 'Principal Secret';
        break;
      case 'fileFormat':
        value = 'File Type';
        break;
      case 'separator':
        value = 'Separator';
        break;
      case 'delimiter':
        value = 'Separator';
        break;
      case 'header':
        value = 'Header';
        break;
      case 'customHeader':
        value = 'Schema';
        break;
      case 'multiline':
        value = 'Multiline';
        break;
      case 'inferSchema':
        value = 'Infer Schema';
        break;
      case 'path':
        value = 'Path';
        break;
      case 'charset':
        value = 'Charset';
        break;
      case 'compressionCodec':
        value = 'Compression';
        break;
      case 'compressionLevel':
        value = 'Compression Level';
        break;
      case 'rootTag':
        value = 'Root Tag';
        break;
      case 'rowTags':
        value = 'Row Tags';
        break;
      case 'joinRowTags':
        value = 'Join Row Tags';
        break;
      case 'compression':
        value = 'Compression';
        break;
      case 'pushdown':
        value = 'Push Down';
        break;
      case 'query':
        value = 'Query';
        break;
      case 'readDir':
        value = 'Read Directory';
        break;
      case 's3BucketName':
        value = 'Bucket Name';
        break;
      case 's3AccessKey':
        value = 'Access Key';
        break;
      case 's3SecretKey':
        value = 'Secret Key';
        break;
      case 'fileTypeCSV':
        value = 'CSV';
        break;
      case 'dataTypeJson':
        value = 'JSON';
        break;
      case 'fileTypeParquet':
        value = 'PARQUET';
        break;
      case 'dataTypeAvro':
        value = 'AVRO';
        break;
      case 'fileTypeXML':
        value = 'XML';
        break;
      case 'fileTypeORC':
        value = 'ORC';
        break;
      case 'isDateRichTrue':
        value = 'Is Date Rich True';
        break;
      case 'esReaderUser':
        value = 'Username';
        break;
      case 'esReaderPassword':
        value = 'Password';
        break;
      case 'uploadJson':
        value = 'Private Key File';
        break;
      case 'uploadJsonName':
        value = 'Secret File';
        break;
      case 'project':
        value = 'Project Id';
        break;
      case 'dataset':
        value = 'Dataset Name';
        break;
      case 'executeOnServer':
        value = 'Execute on Server';
        break;
      case 'fetchSize':
        value = 'Fetch Size';
        break;
      case 'createPartition':
        value = 'Create Partition';
        break;
      case 'partitionBy':
        value = 'Partition By';
        break;
      case 'partitionColumn':
        value = 'Partition Column';
        break;
      case 'selectedColumns':
        value = 'Selected Columns';
        break;
      case 'partitionColumns':
        value = 'Partition Columns';
        break;
      case 'name':
        value = 'Name';
        break;
      case 'aliasName':
        value = 'Alias Name';
        break;
      case 'colType':
        value = 'Column Type';
        break;
      case 'limit':
        value = 'Limit';
        break;
      case 'isFilter':
        value = 'isFilter';
        break;
      case 'fieldName':
        value = 'Field Name';
        break;
      case 'operation':
        value = 'Operation';
        break;
      case 'formulaType':
        value = 'Formula Type';
        break;
      case 'outputFieldName':
        value = 'Output Field Name';
        break;
      case 'secondArgs':
        value = 'Second Args';
        break;
      case 'thirdArgs':
        value = 'Third Args';
        break;
      case 'Formula':
        value = 'Formula';
        break;
      case 'formula':
        value = 'Formula';
        break;
      case 'joinType':
        value = 'Join Type';
        break;
      case 'joinColumns':
        value = 'Columns';
        break;
      case 'leftColumns':
        value = 'Left Columns';
        break;
      case 'rightColumns':
        value = 'Right Columns';
        break;
      case 'groupByColumns':
        value = 'Group By Columns';
        break;
      case 'aggregation':
        value = 'Aggregation';
        break;
      case 'compareValue':
        value = 'Compare Value';
        break;
      case 'dataType':
        value = 'Data Type';
        break;
      case 'alias':
        value = 'Alias';
        break;
      case 'colsToSortWithOrder':
        value = 'Columns to sort with order';
        break;
      case 'sortKey':
        value = 'Sort key';
        break;
      case 'order':
        value = 'Order';
        break;
      case 'athenaAccessKey':
        value = 'Access Key';
        break;
      case 'athenaSecretKey':
        value = 'Secret Key';
        break;
      case 'athenaTableName':
        value = 'Table Name';
        break;
      case 'athenaDatabaseName':
        value = 'Database Name';
        break;
      case 'dataSource':
        value = 'DataSource';
        break;
      case 'workGroup':
        value = 'Work Group';
        break;
      case 'queryLocation':
        value = 'Query Location';
        break;
      case 'athenaQuery':
        value = 'Query';
        break;
      default:
        value = key;
        break;
    }
    return value;
  }

}
