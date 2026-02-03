import { Component, Input, SimpleChanges, OnChanges, EventEmitter, Output, ViewChild, ElementRef, HostListener, ChangeDetectionStrategy, ChangeDetectorRef, Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, FormBuilder, FormControl, AbstractControl, FormGroup, FormArray } from '@angular/forms';
import { ControlModel } from '../model/control.model';
import * as FileSaver from 'file-saver';
import { EditorService } from '../../editor.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { DynamicFormControlService } from '../dynamic-form-control.service';
import { DynamicFormService } from '../dynamic-form.service';
import { HelperService } from '../../../../../core/helper/helper.service';
import { Base64Service } from '../../../../../shared/service/base64.service';
import { CronOptions } from "cron-editor/cron-editor";
import { CronEditorComponent } from "cron-editor";
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { SchemaViewerComponent } from '../schema-viewer/schema-viewer.component';
import { EditorFromTextArea } from 'codemirror';
import { CodemirrorComponent } from '@ctrl/ngx-codemirror';
import { MatDialog } from '@angular/material/dialog';
import { debounceTime, interval, Observable, Subject, Subscription, takeUntil } from 'rxjs';
import * as xlsx from 'xlsx';
import { SchemaPropertyDialogComponent } from '../../modal-dialog/schema-property-dialog/schema-property-dialog.component';
import { MatOptionSelectionChange } from '@angular/material/core';
import { ConvertersService } from '../../../../../shared/service/converters.service';
import { TimezoneData } from '../../../../../shared/Json/timezone'
import { JobsService } from '../../../../service/jobs.service';
import { VcsPushPullComponent } from '../../../../../shared/components/vcs-push-pull/vcs-push-pull.component';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
import { AutoCompleteService } from '../../../../../core/services/autocomplete/auto-complete.service';
import { PipelineService } from '../../../../../modules/service/pipeline.service';
declare let XLSX: any;

interface ISelectOption {
    key: string;
    value: string;
    note?: string;
}
@Pipe({
    name: 'is_form_value',
    pure: true
})
export class IsFormValue implements PipeTransform {
    transform(items: any): any {
        if (items) {
            const formValueKeys = Object.keys(items);
            const idx = formValueKeys.findIndex(key => items[key]);
            if (idx > -1) {
                return true
            } else {
                return false
            }
        } else {
            return false
        }
    }
}

@Component({
    selector: 'app-dynamic-control',
    templateUrl: './dynamic-control.component.html',
    styleUrls: ['./dynamic-control.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})

export class DynamicControlComponent implements OnChanges {
    @HostListener('window:keydown', ['$event'])
    onKeyDown(event: KeyboardEvent): void {
        if (event.getModifierState && event.getModifierState('Control') && event.keyCode === 32) {
            this.autoCompleteFlag = "autoGlobal";
        }
    }
    private static BASE_URL: string = window['base_url'];
    autoCompleteFlag: string = "off";
    @Input() control: ControlModel<any>;
    @Input() pipelineId: ControlModel<any>;
    @Input() component: any;
    @Input() form: UntypedFormGroup;
    @Output('action') actionControl: EventEmitter<any> = new EventEmitter<any>();
    @Output('changeSibling') siblingControl: EventEmitter<any> = new EventEmitter<any>();
    @Output('deleteFlowchartLink') deleteFlowchartLink: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('file', { read: ElementRef, static: false }) public myInputVariable: ElementRef;
    @ViewChild('dropDownSelectInput', { read: ElementRef, static: false }) public dropDownSelectInput: ElementRef;
    @ViewChild('upload', { read: ElementRef, static: false }) public myUpload: ElementRef<HTMLElement>;
    @ViewChild('cronEditorComponent') cronEditorComponent: CronEditorComponent;
    @ViewChild('codemirror') ngxCodeMirror: CodemirrorComponent;
    @ViewChild('filterSearchInput', { static: false }) filterSearchInput: ElementRef;
    codeMirror: EditorFromTextArea;
    searchInput = '';
    scrollIndex: Number;
    loader: boolean = false;
    controlLoader: boolean = false;
    public keyUp = new Subject<string>();
    dpModels: Array<any> = [];
    projects: Array<any> = [];
    bucketNames: Array<any> = [];
    sandboxs: Array<any> = [];
    dsLabModels: Array<any> = [];
    certificateFolder: Array<any> = [];
    dsLabScripts: Array<any> = [];
    dataBaseNameList: Array<any> = [];
    tableList: Array<any> = [];
    autoMLModels: Array<any> = [];
    jobTriggerModels: Array<any> = [];
    ingestions: Array<any> = [];
    gaSourcesList: Array<any> = [];
    dataPrepSteps: Array<any> = [];
    selectedDataPrepSteps: Array<any> = [];
    option: ISelectOption;
    items: Array<any>;
    functionNames: Array<any>;
    secretKeyArrayControls;
    connectionStrArrayControls;
    cronExpression: string = '0 0/0 * 1/1 * ? *';
    trueFlag: boolean = true;
    maxDate: Date = new Date();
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

    public cronOptions: CronOptions = {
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
    };
    filteredGlobalVariables: Array<any>;
    globalVariables: Array<any>;
    private _globalVariableSubscription: Subscription;
    codeMirrorSus: Subscription;
    classPrimary : string = "biz-btn-primary"
    agentIndexNumber : number = 0
    metadata : any[] = []
    focusedControlKey : string = ''
    MetadataSuggestions: any[] = [];
    filteredMetadataSuggestions: any[] = [];
    private destroy$ = new Subject<void>();

    constructor(
        private editorService: EditorService,
        private jobService: JobsService,
        private dynamicFormControlService: DynamicFormControlService,
        private dynamicFormService: DynamicFormService,
        private helperService: HelperService,
        private base64Service: Base64Service,
        private snackbarService: SnackBarService,
        private dialog: MatDialog,
        private cdr: ChangeDetectorRef,
        private convertersService: ConvertersService,
        private TranslatePipeService:TranslatePipeService,
        private autoComplete:AutoCompleteService,
        private pipelineService:PipelineService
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

    onFieldFocus(controlKey: string) {
        this.focusedControlKey = controlKey;
        this.filteredMetadataSuggestions = [];
        this.MetadataSuggestions = [];
            this.metadata.forEach((res: Record<string, any>) => {
            if (res.hasOwnProperty(this.focusedControlKey)) {
                const value = res[this.focusedControlKey];
                if (value != null && (typeof value === 'string' || Array.isArray(value)) && value.length > 0) {
                    this.filteredMetadataSuggestions.push(value);
                    this.MetadataSuggestions.push(value);
                }
            }
        });
    }


    onChangeSearch(event, control) {
        this.searchInput = event?.target?.value || '';
        if (control.key === 'dsLabProjectId' || control.key === 'projectId' || control.key === 'pythonProjectId' || control.key === 'autoMLProjectId' || control.key === 'dataset_id' || control.key === 'sandbox_id' ||
            control.key === 'sandboxReaderId' || control.key === 'sandboxWriterTable') {
            control.options = (this.searchInput !== '') ? this.filterItem(this.projects) : this.projects;
        }
        else if (control.key === 'dsLabModelId') {
            control.options = (this.searchInput !== '') ? this.filterItem(this.dsLabModels) : this.dsLabModels;
        }
        else if(control.key === 'schema'){
            control.options = (this.searchInput !== '') ? this.filterItem(this.bucketNames) : this.bucketNames;
        } 
        else if (control.key === 'dbName') {
            this.dataBaseNameList = control.options
            control.options = (this.searchInput !== '') ? this.filterItem(this.dataBaseNameList) : this.dataBaseNameList;
        }
        else if (control.key === 'table') {
            this.tableList = control.options
            control.options = (this.searchInput !== '') ? this.filterItem(this.tableList) : this.tableList;
        }
        else if (control.key === 'autoMLModelId') {
            control.options = (this.searchInput !== '') ? this.filterItem(this.autoMLModels) : this.autoMLModels;
        }
        else if (control.key === 'job_id') {
            control.options = (this.searchInput !== '') ? this.filterItem(this.jobTriggerModels) : this.jobTriggerModels;
        }
        else if (control.key === 'timezoneString') {
            control.options = (this.searchInput !== '') ? this.filterItem(TimezoneData) : TimezoneData;
        }
        else if (control.key === 'py_certificate_folder' || control.key === 'certificateFolder' || control.key === 'jdbcWriterCertificateFolder' ||
            control.key === 'mongoReaderCertificateFolder' || control.key === 'mongoCertificateFolder' || control.key === 'pyw_certificate_folder' ||
            control.key === 'aggregate_certificate_folder' || control.key === 'clickhousewriter_certificate_folder' || control.key === 'clickhouse_certificate_folder' ||
            control.key === 'lookup_certificateFolder') {
            control.options = (this.searchInput !== '') ? this.filterItem(this.certificateFolder) : this.certificateFolder;
        }
        else if (control.key === 'dsLabScriptId' || control.key === 'pythonScriptId') {
            this.dsLabScripts = JSON.parse(sessionStorage.getItem('dsLabScripts'));
            control.options = (this.searchInput !== '') ? this.filterItem(this.dsLabScripts) : this.dsLabScripts;
        }
        else if (control.key === 'dsLabFunctionName') {
            this.functionNames = JSON.parse(sessionStorage.getItem('dsLabFunctionName'));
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
                request.url = DynamicControlComponent.BASE_URL;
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

    getDriverImageName(key: string) {
        if (key && (this.control.key === 'driver' || this.control.key === 'channel') && key !== 'sftp' && key !== 'url' && key !== 'live' && key !== 'media_file') {
            if (key === "com.mysql.jdbc.Driver" || key === 'mysql') return "MySQL";
            else if (key === "com.microsoft.sqlserver.jdbc.SQLServerDriver" || key === 'mssql') return "MSSQL";
            else if (key === "oracle.jdbc.driver.OracleDriver" || key === 'oracle') return "Oracle";
            else if (key === "org.postgresql.Driver" || key === 'postgresql') return "Postgres";
            else if (key === "com.amazon.redshift.jdbc42.Driver") return "redshift";
            else if (key === "clickhouse") return "CLICKHOUSE";
            else if (key === 'standard' || key === 'srv' || key === 'mongodb') return 'Mongodb';
            else {
                return key;
            }
        } else {
            return false;
        }
    }

    getTriggerValue(control) {
        control.value = this.form.get(control?.key)?.value
        if (control) {
            const idx = control.options.findIndex(o => o.key === control.value)
            if (idx > -1) {
                return control.options[idx].value
            }
            else {
                return ''
            }
        }
    }

    ngAfterViewInit() {
        if (this.control.controlType === "queryeditor") {
            setTimeout(() => {
                this.ngxCodeMirror.codeMirror.refresh();
            }, 1000);
        }
    }

    getMetadata(){
        this.autoComplete.getMetaData()
            .pipe(takeUntil(this.destroy$))
            .subscribe(data => {
                this.metadata = data;
            });
    }

     ngOnInit() {
        this.getMetadata()
    }


    ngOnChanges(changes: SimpleChanges) {
        if (changes && changes.control &&
            changes.control.currentValue.hasOwnProperty('isDynamic') && changes.control.currentValue['isDynamic']) {
            if (Object.keys(changes.control.currentValue.dynamicOption).length > 0) {
                const response = changes.control.currentValue['dynamicOption']['response']['binding'];
                let request = changes.control.currentValue['dynamicOption']['request'];
                request.url = DynamicControlComponent.BASE_URL;
                if (changes.control.currentValue.isDynamic && (changes.control.currentValue.key === 'serviceIdSN' || changes.control.currentValue.key === 'serviceIdGA' ||
                    changes.control.currentValue.key === 'dsLabProjectId' || changes.control.currentValue.key === 'pythonProjectId' || changes.control.currentValue.key === 'autoMLProjectId' || changes.control.currentValue.key === 'job_id' ||
                    changes.control.currentValue.key === 'dataset_id' || changes.control.currentValue.key === 'sandbox_id' || changes.control.currentValue.key === 'sandboxReaderId' ||
                    changes.control.currentValue.key === 'prep_ids' || changes.control.currentValue.key === 'dsLabScriptId' || changes.control.currentValue.key === 'pythonScriptId' || changes.control.currentValue.key === 'autoMLModelId' ||
                    changes.control.currentValue.key === 'dsLabFunctionName' || changes.control.currentValue.key === 'dsLabModelId' || changes.control.currentValue.key === 'sheetName' || changes.control.currentValue.key === 'projectId' ||
                    changes.control.currentValue.key === 'schema' || changes.control.currentValue.key === 'dbName' || changes.control.currentValue.key === 'table')
                ) {
                    let serviceName;
                    let functionName = '';
                    if (changes.control.currentValue.key === 'serviceIdSN' || changes.control.currentValue.key === 'serviceIdGA') {
                        request.path = '/datamanagement/getAllDataSet';
                        request.body = {
                            isPublished: 0,
                            type: changes.control.currentValue.label === 'Service Now DataSet' ? 'servicenowapiconnector' : 'googleanalyticsapiconnector'
                        };
                        functionName = 'getAllDataSet'
                        serviceName = this.editorService.getAllDataSet(request)
                    }
                    else if (changes.control.currentValue.key === 'dsLabProjectId' || changes.control.currentValue.key === 'pythonProjectId' || changes.control.currentValue.key === 'autoMLProjectId') {
                        request.body = { method: 'POST', data: {} };
                        functionName = 'getAllProjects'
                        serviceName = this.editorService.getAllProjects(request)
                    }
                    else if (changes.control.currentValue.key === 'schema') {
                        request.body = { method: 'POST', data: { assetType: 'datalake' } };
                        functionName = 'getAllBucketNames'
                        serviceName = this.editorService.getBucketNames(request)
                    }
                    else if (changes.control.currentValue.key === 'dbName') {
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
                    else if (changes.control.currentValue.key === 'table') {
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
                    else if (changes.control.currentValue.key === 'autoMLModelId' && this.form.controls.autoMLProjectId.value === '') {
                        request.body = { method: 'POST', data: {} };
                        functionName = 'getAllModels'
                        serviceName = this.editorService.getModels(request)
                    }
                    else if (changes.control.currentValue.key === 'projectId') {
                        request.body = { method: 'POST', data: {"type":11} };
                        functionName = 'getAllProjects1'
                        serviceName = this.editorService.getAllProjects(request)
                    }
                    else if (changes.control.currentValue.key === 'job_id') {
                       if(changes.control.currentValue.label === 'Job'){
                        request.body = { method: 'POST', data: {} };
                        functionName = 'getAllJob'
                        serviceName = this.jobService.getAllJob()
                       }else if(changes.control.currentValue.label === 'Pipeline'){
                         request.body = { method: 'POST', data: {} };
                        functionName = 'getAllPipelines'
                        serviceName = this.pipelineService.getAllPipeline()
                       }
                    }
                    else if (changes.control.currentValue.key === 'dataset_id') {
                        request.path = '/datamanagement/getAllDataSet';
                        request.body = { isPublished: 0, spacekey: sessionStorage.getItem('bvz_spacekey') };
                        functionName = 'getDatasets'
                        serviceName = this.editorService.getDatasets(request)
                    }
                    else if (changes.control.currentValue.key === 'sandbox_id' || changes.control.currentValue.key === 'sandboxReaderId') {
                        request.path = this.component.componentId === "comp_16660814752246403" ? '/files/getAllDatasetHavingDataprep' : '/files/getSandboxDatasetByType';
                        let sourceType = 'all';
                        switch (this.form.value?.sandboxReaderFileFormat) {
                            case 'fileTypeCSV': sourceType = 'csv'; break;
                            case 'dataTypeJson': sourceType = 'json'; break;
                            case 'dataTypeAvro': sourceType = 'avro'; break;
                            case 'fileTypeParquet': sourceType = 'parquet'; break;
                            case 'fileTypeXML': sourceType = 'xml'; break;
                            case 'fileTypeExcel': sourceType = 'xlsx'; break;
                        }
                        request.body = {
                            datasourcetype: sourceType,
                            token: sessionStorage.getItem('bvz_token'),
                            // token: 'eyJzZXNpb25WYWxpZGF0ZSI6IiIsImRhdGUiOiIiLCJ1c2VyIjoiMjMyNjU0MV8xIiwiYWN0aXZlU2Vzc2lvbiI6Mywic3BhY2UiOiI0NjI1IiwidXNlclNlc3Npb24iOjEsImFsZyI6IkhTMjU2IiwiemlwIjoiR1pJUCJ9.H4sIAAAAAAAAADXTxxKqSACF4XdxPdwiSZhdgzY0OUnaUJKkQZIgKFPz7uNmzvJfnqrvn1O74tPfJ5qhuTNLZdTpr9Pyzn-l-mpNrhTYxhq6HYiyMFrQME2FjDjUlXc_BLh2_6jsgsD_U8NbHGV3UwpEg-FsvV0_4A0nNQz4pF9DpX_i3r8HtiJ7tDasrrxda44oJaCP9fvSDIOZHS9GOu_SjILbBCl30lqcqFe5nZ1v9NiHHRyCbrpaJfO0QHme2YESjUdZAqVZfRgFrcM98m-udF5Gc7mI0sCMFN7AE9DEvmz8_L1iVbl_YlJCIzbkCR9HuEd6IjVSjL4YH6wDI_UZ3m1f15ibXUIyHc4K-WjPwJvVSgqU5FiGNJtg-YxUKDdWqVu-ee2kACkxmPVMnsN8RER9gF7pHSgb1zOsp2Un6CNWQkTOROMLYOtKFBhr98yaefU8vRc7pwdpguLcotC4MCKkvNdnLWmz1YrgWVvRk5rHEOm2L6nVTkROfkQBNI7DnXz9PUv9MuurJ9563xHMsBptmkTuiG2mjR_MbjRGIBMglHYpbDtp1PbSMuGnUj-vM3yJa0yGNdFtdk-JRSOmWHwUi318EZGQZm8Ot2NJGok0OxbKlyWddqMLbcDDGhPd3hcttHOe_-QsdEsbhu1Ev5ZNWml-tEuClod7s5-VqiBo4-nIxpals03OGteZQEQmM3HOZfWtlXzFfTbXmTNkvMTW06GSoqgJAZMyRxluTbnAb21s1gi79LFuvLtV4pbv_lTzgRHQalPLzxG6gr1WFR3SF9ki3YKiHnIqJFM0ALof3wpXRtd8uJG8AEBcnFPv9W5TCYyNeYzxXcidq1Q5n9BD7w9Whob2Y4gXDh903pHsN0ivSyf0bMLupvguMDnZ397by_cmWMrWmdrlFqiFwuwOSU8hipLftXf5i3lvyc0LOZfDhwDce7hcQO8mPzR_sHj3chSWyzNLE1WMI-6SgM6-ZmSyYKsIlaT4kh_jZlvsTydelp9OlqPPp3__A6_qpdy-AwAA.ZiPdjWZsPp-9Q_XHXb1U3HxmnbSPyi8j7QIMGpj75n4'
                        };
                        functionName = 'getSandbox'
                        serviceName = this.editorService.getSandbox(request)
                    }
                    else if (changes.control.currentValue.key === 'sheetName' && this.form.value?.sandboxReaderId) {
                        request.body = { method: 'POST', data: { "sandboxId": this.form.value.sandboxReaderId } };
                        functionName = 'getExcelSheetName'
                        serviceName = this.editorService.getExcelSheetName(request)
                    }
                    else if (changes.control.currentValue.key === 'prep_ids') {
                        if (changes.control.currentValue.value && changes.control.currentValue.value.length) {
                            request = {}
                            request = this.form.get('data_center_type')?.value === 'dataset' ?
                                { referenceId: this.form.get('dataset_id').value.toString(), type: '1' } :
                                { referenceId: this.form.get('sandbox_id').value.toString(), type: '2' }
                            functionName = 'datasetMapping'
                            serviceName = this.editorService.datasetMapping(request)
                        }
                    }
                    else if (changes.control.currentValue.key === 'pythonScriptId' || changes.control.currentValue.key === 'dsLabScriptId' || changes.control.currentValue.key === 'autoMLModelId') {
                        const key = changes.control.currentValue.key === 'dsLabScriptId' ? 'dsLabProjectId' : changes.control.currentValue.key === 'autoMLModelId' ? 'autoMLProjectId' : changes.control.currentValue.key === 'pythonScriptId' ? 'pythonProjectId' : ''
                        if (key && this.form.get(key).value !== '') {
                            request.body = {
                                method: 'POST',
                                data: { "projectId": this.form.get(key).value }
                            };
                            functionName = (key === 'dsLabProjectId' || key === 'pythonProjectId') ? 'getAllPublishedNotebooks' : 'getAllAutoMLModels'
                            serviceName = (key === 'dsLabProjectId' || key === 'pythonProjectId') ? this.editorService.getAllPublishedNotebooks(request) : this.editorService.getAllAutoMLModels(request)
                        }
                    }
                    else if (changes.control.currentValue.key === 'dsLabFunctionName') {
                        if (this.form.get('dsLabScriptId').value !== '' && this.form.get('dsLabProjectId').value !== '') {
                            request.body = {
                                method: 'POST',
                                data: { "id": this.form.get('dsLabScriptId').value }
                            };
                            functionName = 'getNotebookById'
                            serviceName = this.editorService.getNotebookById(request)
                        }
                    }
                    else if (changes.control.currentValue.key === 'dsLabModelId') {
                        if (this.form.get('dsLabProjectId').value !== '') {
                            request.body = request.body = {
                                method: 'POST',
                                data: { "projectId": this.form.get('dsLabProjectId').value }
                            }
                            functionName = 'getAllNoteBookModels'
                            serviceName = this.editorService.getAllNoteBookModels(request)
                        }
                    }
                    if (serviceName && functionName) {
                        this.loader = true;
                        serviceName.subscribe(
                            (result: any) => {
                                switch (functionName) {
                                    case 'getAllDataSet':
                                        this.gaSourcesList = [];
                                        result.forEach(opt => this.gaSourcesList.push({
                                            key: opt.serviceId,
                                            value: opt.queryName
                                        }));
                                        changes.control.currentValue['dynamicOption']['response']['binding'] = result.map((res) => ({ queryName: res.queryName, serviceId: res.serviceId }));
                                        changes.control.currentValue['dynamicOption']['request'] = request;
                                        this.control['options'] = this.gaSourcesList;
                                        let id = result.findIndex(rs => rs.serviceId === parseInt(changes.control.currentValue.value));
                                        if (id !== -1) {
                                            this.actionControl.emit({
                                                type: 'set-option',
                                                key: this.control['key'],
                                                option: result[id].serviceId
                                            });
                                        }
                                        break;
                                    case 'getAllProjects':
                                        if (result && result.success) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['workspaces'].map((res) => ({ name: res.name, id: res.id }));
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
                                                changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({asset:res.asset,id:res.id,uRefId:res.uRefId}) );
                                            } 
                                            this.bucketNames = [];
                                            lineages.forEach(opt => this.bucketNames.push({
                                                value: opt.asset,
                                                key: opt.uRefId,
                                                key1:opt.id.toString()
                                            }));
                                            this.control['options'] = this.bucketNames;
                                        }
                                        break;
                                      case  'getAllDatabases':
                                        if (result && result.success) {
                                            const lineages = JSON.parse(result?.Lineages)
                                            if (Array.isArray(lineages)) {
                                                changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({asset:res.asset,id:res.id,uRefId:res.uRefId}) );
                                            } 
                                            this.dataBaseNameList = [];
                                            lineages.forEach(opt => this.dataBaseNameList.push({
                                                value: opt.asset,
                                                key: opt.uRefId,
                                                key1:opt.id.toString()
                                            }));
                                            this.control['options'] = this.dataBaseNameList;
                                        }
                                        break;
                                        case  'getAllTables':
                                        if (result && result.success) {
                                            const lineages = JSON.parse(result?.Lineages)
                                            if (Array.isArray(lineages)) {
                                                changes.control.currentValue.dynamicOption.response.binding = lineages.map(res => ({asset:res.asset,id:res.id,uRefId:res.uRefId}) );
                                            } 
                                            this.tableList = [];
                                            lineages.forEach(opt => this.tableList.push({
                                                value: opt.asset,
                                                key: opt.uRefId,
                                                key1:opt.id.toString()
                                            }));
                                            this.control['options'] = this.tableList;
                                        }
                                        break;
                                    case 'getAllModels':
                                        if (result && result.success === true) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['notebookModels'].map((opt)=>({modelName: opt.modelName, id: opt.id.toString()}));
                                            this.autoMLModels = [];
                                            result['notebookModels'].forEach(opt => this.autoMLModels.push({
                                                value: opt.modelName,
                                                key: opt.id.toString()
                                            }));
                                            this.control['options'] = this.autoMLModels;
                                        }
                                        break;
                                        case 'getAllProjects1':
                                        if (result && result.success) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['workspaces'].map((res) => ({ name: res.name, id: res.id }));;
                                            this.projects = [];
                                            result['workspaces'].forEach(opt => this.projects.push({
                                                value: opt.name,
                                                key: parseInt(opt.id.toString())
                                            }));
                                            this.control['options'] = this.projects;
                                        }
                                        break;
                                    case 'getExcelSheetName':
                                        if (result.success) {
                                            const sheetNames = []
                                            if (result.sheetNames && result.sheetNames.length) {
                                                result.sheetNames.forEach(name => sheetNames.push({ key: name, value: name }))
                                                this.control.options = sheetNames
                                            }
                                        } else {
                                            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                                `pipelineAllData.snackBar.sheet_Names_not_found`) , '', { type: 'error' });
                                        }
                                        break;
                                    case 'getAllJob':
                                        if (result) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result.data.map((res) => { ({ jobDefinition: { name: res.jobDefinition.name }, jobId: res.jobId }) });
                                            this.jobTriggerModels = [];
                                            result?.data?.forEach(opt => {
                                                if (opt.isOnDemand === true) {
                                                    this.jobTriggerModels.push({
                                                        value: opt.jobDefinition.name,
                                                        key: opt.jobId
                                                    });
                                                }
                                            });
                                            this.control['options'] = this.jobTriggerModels;
                                        }
                                        break;
                                        case 'getAllPipelines':
                                        if (result) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result.data.map((res) => { ({ pipelineDefinition: { name: res.pipelineDefinition.name }, jobId: res.pipelineId }) });
                                            this.jobTriggerModels = [];
                                            result?.data?.forEach(opt => {
                                                this.jobTriggerModels.push({
                                                      value: opt.pipelineDefinition.name,
                                                      key: opt.pipelineId
                                                 });
                                            });
                                            this.control['options'] = this.jobTriggerModels;
                                        }
                                        break;
                                    case 'getDatasets':
                                        if (result) {
                                            this.projects = [];
                                            result.forEach(opt => this.projects.push({
                                                value: opt.queryName,
                                                key: opt.serviceId
                                            }));
                                            this.control['options'] = this.projects;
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
                                    case 'datasetMapping':
                                        if (result && result.length) {
                                            this.selectedDataPrepSteps = [];
                                            this.dataPrepSteps = [];
                                            this.dataPrepSteps = result.map(re => {
                                                return {
                                                    key: re.id,
                                                    value: re.name
                                                }
                                            })
                                            sessionStorage.setItem('dataPrepSteps', JSON.stringify(this.dataPrepSteps))
                                            this.actionControl.emit({
                                                type: 'add-dataset-prep',
                                                options: this.dataPrepSteps,
                                                key: 'prep_ids',
                                                value: changes.control.currentValue.value
                                            });
                                            this.actionControl.emit({
                                                type: 'show-dataprep',
                                                value: changes.control.currentValue.value,
                                                control: changes.control.currentValue
                                            });
                                            this.selectedDataPrepSteps = changes.control.currentValue.value
                                        } else {
                                            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                                `pipelineAllData.snackBar.no_Preparations_found`)  , 'Select another Dataset', {
                                                type: 'error'
                                            });
                                        }
                                        break;
                                    case 'getNotebookById':
                                        if (result && result.success === "true") {
                                            let script = '';
                                            if (JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content) {
                                                script = JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content;
                                                this.actionControl.emit({
                                                    type: 'set-dsScript',
                                                    key: 'dsLabScript',
                                                    script: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content),
                                                    length: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content).split(/\r\n|\r|\n/).length
                                                });
                                                this.functionNames = [];
                                                this.functionNames = this.editorService.getFunctionNamesFromScript(script);
                                                sessionStorage.setItem('dsLabFunctionName', JSON.stringify(this.functionNames));
                                                if (this.functionNames.length) {
                                                    this.actionControl.emit({
                                                        type: 'set-ds-model',
                                                        key: 'dsLabFunctionName',
                                                        value: changes.control.currentValue.value,
                                                        options: this.functionNames
                                                    });
                                                }
                                            }
                                        }
                                        break;
                                    case 'getAllNoteBookModels':
                                        if (result && result.success === true) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['notebookModels'].map((res) => ({ modelName: res.modelName, id: res.id }));
                                            this.dsLabModels = [];
                                            result['notebookModels'].forEach(opt => this.dsLabModels.push({
                                                value: opt.modelName,
                                                key: opt.id.toString()
                                            }));
                                            this.control['options'] = this.dsLabModels;
                                            let id = result['notebookModels'].findIndex(rs => rs.id.toString() === changes.control.currentValue.value);
                                            this.actionControl.emit({
                                                type: 'set-option',
                                                key: this.control['key'],
                                                option: (id !== -1) ? result['notebookModels'][id].id.toString() : result['notebookModels'][0].id.toString()
                                            });
                                        }
                                        break;
                                    case 'getAllPublishedNotebooks':
                                        if (result && result.success === true) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['notebooks'].map((res) => ({ notebookName: res.notebookName, id: res.id }));
                                            this.dsLabScripts = [];
                                            result['notebooks'].forEach(opt => this.dsLabScripts.push({
                                                value: opt.notebookName,
                                                key: opt.id.toString()
                                            }));
                                            this.control['options'] = this.dsLabScripts;
                                            sessionStorage.setItem('dsLabScripts', JSON.stringify(this.dsLabScripts));
                                        }
                                        break;
                                    case 'getAllAutoMLModels':
                                        if (result && result.success === true) {
                                            changes.control.currentValue['dynamicOption']['response']['binding'] = result['notebookModels'].map((res) => ({ modelName: res.modelName, id: res.id }));
                                            this.autoMLModels = [];
                                            result['notebookModels'].forEach(opt => this.autoMLModels.push({
                                                value: opt.modelName,
                                                key: opt.id.toString()
                                            }));
                                            this.control['options'] = this.autoMLModels;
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
                else if (changes.control.currentValue.key === 'clickhouse_certificate_folder' || changes.control.currentValue.key === 'clickhousewriter_certificate_folder' ||
                    changes.control.currentValue.key === 'certificateFolder' || changes.control.currentValue.key === 'jdbcWriterCertificateFolder' ||
                    changes.control.currentValue.key === 'lookup_certificateFolder' || changes.control.currentValue.key === 'aggregate_certificate_folder' ||
                    changes.control.currentValue.key === 'mongoReaderCertificateFolder' || changes.control.currentValue.key === 'mongoCertificateFolder' ||
                    changes.control.currentValue.key === 'py_certificate_folder' || changes.control.currentValue.key === 'pyw_certificate_folder' ||
                    changes.control.currentValue.key === 'changestream_certificate_folder') {
                    this.editorService.getSslCertificateFolder(request).subscribe(result => {
                        if (result && result.success === true) {
                            if (result.settings && result.settings.length > 0) {
                                const settings = result.settings[0].settings ? JSON.parse(result.settings[0].settings) : [];
                                changes.control.currentValue['dynamicOption']['response']['binding'] = settings.map((res) => ({ key: res.key }));
                                this.certificateFolder = [];
                                settings.forEach(opt => this.certificateFolder.push({
                                    value: opt.key,
                                    key: opt.key
                                }));
                                this.control['options'] = this.certificateFolder;
                                let idx = settings.findIndex(rs => rs.key === changes.control.currentValue.value);
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: this.control['key'],
                                    option: (idx !== -1) ? settings[idx].key : null
                                });
                            }
                        }
                    })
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
                                changes.control.currentValue['dynamicOption']['response']['binding'] = result.map((res) => ({ scriptName: res.scriptName }));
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
                                changes.control.currentValue['dynamicOption']['response']['binding'] = result.map((res) => ({ ingestionName: res.ingestionName }));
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
                                changes.control.currentValue['dynamicOption']['response']['binding'] = result.map((res) => ({ modelId: res.modelId, aliasName: res.aliasName }));
                                let id = result.data.findIndex(rs => rs.modelName === changes.control.currentValue.value);
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: this.control['key'],
                                    option: (id !== -1) ? result.data[id].modelId : result.data[0].modelId
                                });
                            } else {
                                return this.control['options'] = options;
                            }
                        }
                    );
                }
            }
        } else if (changes && changes.control && changes.control.currentValue && changes.control.currentValue.key === 'scheduleTime') {
            if (changes.control.currentValue.value == '') {
                this.cronExpression = '0 0/0 * 1/1 * ? *';
            } else {
                this.cronExpression = changes.control.currentValue.value;
            }
        }
        else {
            this.setDefaultOption();
        }
    }

    setNotebookScriptNFunction(result, keys?) {
        let script = '';
        if (JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content) {
            script = JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content;
            this.actionControl.emit({
                type: 'set-dsScript',
                key: keys?.script || 'dsLabScript',
                script: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content),
                length: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).pipeline_content).split(/\r\n|\r|\n/).length
            });
            this.functionNames = [];
            this.functionNames = this.editorService.getFunctionNamesFromScript(script);
            sessionStorage.setItem('dsLabFunctionName', JSON.stringify(this.functionNames));
            if (!!this.functionNames.length) {
                this.actionControl.emit({
                    type: 'set-ds-model',
                    key: keys?.fun || 'dsLabFunctionName',
                    value: this.functionNames[0].key,
                    options: this.functionNames
                });
            } else {
                this.actionControl.emit({
                    type: 'set-ds-model',
                    key: keys?.fun || 'dsLabFunctionName',
                    value: '',
                    options: []
                });
            }
        } else {
            this.actionControl.emit({
                type: 'set-dsScript',
                key: keys?.script || 'dsLabScript',
                script: '',
                length: 3
            });
            this.actionControl.emit({
                type: 'set-ds-model',
                key: keys?.fun || 'dsLabFunctionName',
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
                    `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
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
        control.properties.push(control.properties[0]);
        control.properties = [...control.properties];
        this.cdr.detectChanges();
    }

    addNextedNewRow(control) {
        const controlForm = this.form.get(control.key) as UntypedFormArray;
        const newControl = JSON.stringify(control.properties[0])
        const controlProperty = [];
        for (let item of JSON.parse(newControl)) {
            delete item.value;
            if (item.isIterable) {
                const NextedControlProperty = [];
                for (let nextedItem of item.properties[0]) {
                    delete nextedItem.value;
                    NextedControlProperty.push(nextedItem)
                }
                item.properties = [NextedControlProperty]
            }
            controlProperty.push(item);
        }
        controlForm.push(this.dynamicFormControlService.createGroup(controlProperty));
        control.properties.push(controlProperty);
        this.cdr.detectChanges();
    }

    addNewDLPRow(control): void {
        this[control.key] = this.form.get(control.key) as UntypedFormArray;
        const controlProperty = [];
        const controlCopy = [];
        control.properties[0].forEach(element => {
            if (element.key === 'columnName' || element.key === 'ruleType') {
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
        this[parentControl.key] = this.form.get(parentControl.key) as UntypedFormArray;
        const controlProperty = [];
        control.properties[0].forEach(element => {
            delete element.value;
            controlProperty.push(element);
        });
        const formgroup = this.dynamicFormControlService.createGroup(controlProperty);
        const formArray: UntypedFormArray = this[parentControl.key].controls[index].controls[control.key];
        formArray.push(formgroup);
        control.properties.push(control.properties[0]);
        this.cdr.detectChanges();
    }

    clearControl(control, index): void {
        const arrayControl = <UntypedFormArray>this.form.get(control.key)['controls'][index];
        if (arrayControl) {
            this.resetControl(arrayControl)
        }
    }

    resetControl(control: AbstractControl) {
        if (control instanceof FormGroup) {
            const formGroup = control as FormGroup;
            Object.values(formGroup.controls).forEach((childControl) => {
                this.resetControl(childControl);
            });
        } else if (control instanceof FormArray) {
            const formArray = control as FormArray;
            formArray.controls.forEach((childControl) => {
                this.resetControl(childControl);
            });
        } else {
            control.setValue('');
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

    clearNestedRows(control, idx) {
        const arrayControl = <UntypedFormArray>this.form.get(this.control.key);
        const controlIdx = this.control.properties[idx].findIndex(cp => cp.controlType === 'iterable');
        arrayControl.controls[idx]['controls'][control.key]['controls'] = [arrayControl.controls[idx]['controls'][control.key]['controls'][0]]
        this.control.properties[idx][controlIdx].properties = [this.control.properties[idx][controlIdx].properties[0]]
        this.resetControl(arrayControl.controls[idx]['controls'][control.key])
    }

    onChangeCheckBox(control, isIterable = false, parentControl?, idx?) {
        /** if isContainsNestedControl is true then it contains nested controls */
        if (control.isContainsNestedControl && control.key !== 'clickhouse_enableSSL' && control.key !== 'clickhousewriter_enableSSL' &&
            control.key !== 'enableSSL' && control.key !== 'jdbcWriterEnableSSL' && control.key !== 'lookup_enableSSL' &&
            control.key !== 'enableTimeTravel' &&
            control.key !== 'aggregate_enableSSL' && control.key !== 'mongoReaderEnableSSL' && control.key !== 'mongoWriterEnableSSL' &&
            control.key !== 'py_enableSSL' && control.key !== 'pyw_enableSSL' && control.key !== 'changestream_enableSSL' && control.key !== 'createPartition' && control.key !== 'readDir'
            && control.key !== 'connectionStr' && control.key !== 'isExternal' && control.key !== 'producerIsExternal' && control.key !== 'secretKey') {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === false);
            const controlSet = control.options[index]['controlSet'] || [];
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
        if (control.isContainsNestedControl && control.key === 'readDir') {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === false);
            const controlSet = control.options[index]['controlSet'] || [];
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
        if (control.isContainsNestedControl && (control.key === 'clickhouse_enableSSL' || control.key === 'clickhousewriter_enableSSL' ||
            control.key === 'enableSSL' || control.key === 'jdbcWriterEnableSSL' || control.key === 'lookup_enableSSL' ||
            control.key === 'enableTimeTravel' ||
            control.key === 'aggregate_enableSSL' || control.key === 'mongoReaderEnableSSL' || control.key === 'mongoWriterEnableSSL' ||
            control.key === 'py_enableSSL' || control.key === 'pyw_enableSSL' || control.key === 'changestream_enableSSL')) {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === true);
            const controlSet = control.options[index]['controlSet'] || [];
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
        if (control.isContainsNestedControl && control.key === 'secretKey') {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === true);
            const controlSet = control.options[index]['controlSet'] || [];
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
            if (this.form.get(control.key).value) {
                if (controlSet[0].value === 'Index') {
                    controlsArray.push(this.dynamicFormService.getControls(this.control.options[1].controlSet[0].options[1].controlSet)[0]);
                }
                this.actionControl.emit({
                    type: 'add-blobe-control',
                    key: control.key,
                    controls: controlsArray || []
                });
            } else {
                if (this.form.controls.hasOwnProperty('partitionColumn')) {
                    controlsArray.push(this.dynamicFormService.getControls(this.control.options[1].controlSet[0].options[1].controlSet)[0]);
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
            if (this.form.value && this.form.value.startFunName) {
                if (functionNames && functionNames.length) {
                    const idx = functionNames.findIndex(f => f.key === this.form.value.startFunName)
                    idx === -1 ? this.form.controls.startFunName.patchValue('') : null
                }
            } else {
                this.form.controls.startFunName.patchValue('')
            }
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
        if (control.key === 'fieldName') {
            const fields = this.form.get('inputFields').value;
            const fieldValues = [];
            fields.forEach(f => fieldValues.push({
                key: f.fieldName,
                value: f.fieldName
            }));
            this.actionControl.emit({
                type: 'add-fields-data',
                keyList: ['aggregationField', 'operations', 'windowField'],
                options: fieldValues || []
            });
        }
    }
    onChangeCron(control) {
        this.form.get(control.key).setValue(this.cronExpression);
    }

    onChangeInput(ev:any) {
        const inputValue = event.target['value'] || '';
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
            }
            if (!this.focusedControlKey) return;
            if(this.focusedControlKey){
                if(inputValue !== '' ){
                  this.filteredMetadataSuggestions = this.MetadataSuggestions
                  const flatSuggestions = this.MetadataSuggestions.flat();
                  let filterAry = flatSuggestions.flat().filter(e=> e.includes(inputValue))
                  filterAry = [...new Set(filterAry)];
                  this.filteredMetadataSuggestions = filterAry
                }else{
                    this.filteredMetadataSuggestions = [...this.MetadataSuggestions]
                }
            } 
            else {
                this.cronExpression = ev.target.value;
            }
        } catch (e) {
            // console.log(e);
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

    hasNoteValue(control, text: boolean = false) {
        const key = control.value;
        for (let option of control.options) {
            if (option.key === key && option.note) {
                if (text) {
                    return "Note: " + this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${option.note}`);
                }
                return true;
            }
        }
        return false;
    }

    clearInput() {
        if (this.filterSearchInput) {
            const inputElement: HTMLInputElement = this.filterSearchInput?.nativeElement;
            inputElement.value = '';
            this.onChangeSearch(null, this.control);
        }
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

    onChangeDropdown(control, isIterable = false, parentControl?, idx?) {
        /** if isContainsNestedControl is true then it contains nested controls */
        this.clearInput();
        if (control.key === 'sheetName' && control.isDynamic) {
            const sheetNames = []
            if (control['dynamicOption']['response']['binding'] && control['dynamicOption']['response']['binding'].length)
                control['dynamicOption']['response']['binding'].forEach(name => sheetNames.push({ key: name, value: name }))
            this.control.options = sheetNames
        }
        if (control.isContainsNestedControl && !control.isLoadComponent &&
            (control.key !== "readUsing" && control.key !== "partitionBy" && control.key !== "readUsingDocker" && control.key !== 'saveMode' && control.key !== 'pyw_saveMode'
                && control.key !== "authentication_sftp" && control.key !== "volumeType" && control.key !== "dsLabVolumeType" && control.key !== 'sandboxReaderFileFormat' &&
                control.key !== 'hudiQueryType' && 
                control.key !== "changestream_connectionType" &&
                control.key !== "recordType" && control.key !== "producerRecordType" && control.key !== "ruleType" &&
                control.key !== "type" && control.key !== "dsLabExecutionType" && control.key !== "securityType" && control.key !== "producerSecurityType" &&
                control.key !== "startFrom" && control.key !== 'body' && control.key !== 'driver')) {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
            control.value = this.form.get(control.key).value;
            if (index !== -1) {
                const controlSet = control.options[index]['controlSet'] || [];
                const controlsArray = this.dynamicFormService.getControls(controlSet);
                if (control.key === 'queryType') {
                    this.actionControl.emit({
                        type: 'remove-control',
                        key: control.key,
                        controls: controlsArray || []
                    });
                }
                this.actionControl.emit({
                    type: 'add-control',
                    key: control.key,
                    controls: controlsArray || []
                });
            }
            if (control.key == 'sandboxReaderStorageType') {
                this.form.controls['sandboxReaderFileFormat'].setValue('')
                this.actionControl.emit({
                    type: 'add-control-second',
                    key: 'sandboxReaderFileFormat',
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
                    const controlsArray = this.dynamicFormService.getControls(controlSet);
                    this.actionControl.emit({
                        type: 'add-control',
                        key: control.key,
                        controls: controlsArray || []
                    });
                } else {
                    const controlSet = control.options[options.findIndex((o) => o.key === 'update')]['controlSet'] || [];
                    const controlsArray = this.dynamicFormService.getControls(controlSet);
                    this.actionControl.emit({
                        type: 'remove-control',
                        key: control.key,
                        controls: controlsArray || []
                    });
                }
            }
        } else if (control.isContainsNestedControl && !control.isLoadComponent && control.key !== "dsLabExecutionType" && control.key !== "securityType" && control.key !== "producerSecurityType"
            && control.key !== "startFrom" && (control.key === "readUsing" || control.key === "partitionBy" || control.key === "readUsingDocker" || control.key === "changestream_connectionType" ||
                control.key === 'saveMode' || control.key === 'pyw_saveMode' || control.key === "authentication_sftp" || control.key === "volumeType" || control.key === "dsLabVolumeType" || control.key === 'sandboxReaderFileFormat'
                || control.key === 'hudiQueryType'
                || control.key === 'recordType' || control.key === "producerRecordType" || control.key === 'body')) {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
            control.value = this.form.get(control.key).value;
            if (index !== -1) {
                const controlSet = control.options[index]['controlSet'] || [];
                const controlsArray = this.dynamicFormService.getControls(controlSet);
                this.actionControl.emit({
                    type: 'add-control-second',
                    key: control.key,
                    controls: controlsArray || []
                });
            }
        } else if (control.isContainsNestedControl && !control.isLoadComponent && (control.key === 'driver')) {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
            control.value = this.form.get(control.key).value;
            if (index !== -1) {
                const controlSet = control.options[index]['controlSet'] || [];
                const controlsArray = this.dynamicFormService.getControls(controlSet);
                this.actionControl.emit({
                    type: 'add-driver-control',
                    key: control.key,
                    controls: controlsArray || []
                });
            }
        } else if (control.isDynamic && control.key === 'sandboxReaderId') {
            control.value = this.form.get(control.key).value;
            const idx = control.options.findIndex(o => o.key == control.value)
            this.actionControl.emit({
                type: 'set-sibiling-field',
                key: 'sandboxReaderTable',
                value: control.options[idx].file
            });
        }
        else if (control.isContainsNestedControl && !control.isLoadComponent && (control.key === "ruleType" || control.key === "type")) {
            control.value = this.form.get('dataLossProtections')['controls'][idx].value[control.key];
            const controlToAdd = this.form.get('dataLossProtections')['controls'][idx].controls[control.key];
            const controlIndex = control.options.findIndex(ctrl => ctrl.key === control.value);
            const controlsArray = this.dynamicFormService.getControls(control.options[controlIndex]['controlSet']);
            this.actionControl.emit({
                type: control.key === 'ruleType' ? 'add-ruleType-control' : 'add-type-control',
                key: control.key,
                ctrlIdx: controlIndex,
                mainIdx: idx,
                controls: controlsArray || []
            });
        } else if (control.isContainsNestedControl && !control.isLoadComponent &&
            (control.key === "dsLabExecutionType" || control.key === "securityType" || control.key === "producerSecurityType")) {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
            control.value = this.form.get(control.key).value;
            if (index !== -1) {
                const controlSet = control.options[index]['controlSet'] || [];
                const controlsArray = this.dynamicFormService.getControls(controlSet);
                this.actionControl.emit({
                    type: 'add-control-third',
                    key: control.key,
                    controls: controlsArray || []
                });
            }
        } else if (control.isContainsNestedControl && !control.isLoadComponent &&
            control.key === 'startFrom') {
            const options: Array<any> = control.options;
            const index = options.findIndex((o) => o.key === this.form.get(control.key).value);
            control.value = this.form.get(control.key).value;
            if (index !== -1) {
                const controlSet = control.options[index]['controlSet'] || [];
                const controlsArray = this.dynamicFormService.getControls(controlSet);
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
            const selectedComponentId = this.form.get(parentControl.key)['controls'][idx].get(control.key).value;
            const selectedComponentInfo = componentArray.filter(component => component.componentId === selectedComponentId);
            const controlsArray = this.dynamicFormService.getControls(selectedComponentInfo[0].componentUIMetaData.properties);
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
        if (control.key !== 'timezoneString' && control.isDynamic && control.options.length > 0) {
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
            } else if (controlObj && controlObj.data && controlObj.data[0].hasOwnProperty('ingestionName')) {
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
            } else if (control.key === 'sandboxReaderId' && control.isDynamic) {
                this.controlLoader = true
                this.actionControl.emit({
                    type: 'set-sandbox-sheetNames',
                    key: 'sheetName',
                    control
                });
            } else if (control.key === 'dataset_id' || control.key === 'sandbox_id') {
                let body = {
                    referenceId: controlVal.toString(),
                    type: ''
                }
                if (control.key === 'dataset_id') {
                    body.type = '1'
                }
                if (control.key === 'sandbox_id') {
                    body.type = '2'
                }
                this.editorService.datasetMapping(body).subscribe(
                    result => {
                        if (result && !!result.length) {
                            this.selectedDataPrepSteps = [];
                            this.dataPrepSteps = [];
                            this.dataPrepSteps = result.map(re => {
                                return {
                                    key: re.id,
                                    value: re.name
                                }
                            })
                            sessionStorage.setItem('dataPrepSteps', JSON.stringify(this.dataPrepSteps))
                            this.actionControl.emit({
                                type: 'add-dataset-prep',
                                options: this.dataPrepSteps,
                                key: 'prep_ids',
                            });
                            this.actionControl.emit({
                                type: 'show-dataprep',
                                value: [],
                                control
                            });
                        } else {
                            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                `pipelineAllData.snackBar.no_Preparations_found`) , 'Select another Dataset', {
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
                                `pipelineAllData.snackBar.no_models_found`) , 'Select another project', {
                                type: 'error'
                            });
                        }
                    },
                    error => console.log(error)
                )
            } else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('name') && control.key === 'pythonProjectId') {
                let request = [];
                this.form.controls['pythonScriptId']['options'] = [];
                this.actionControl.emit({
                    type: 'set-ds-model',
                    key: 'pythonScriptId',
                    value: '',
                    options: []
                });
                this.actionControl.emit({
                    type: 'set-dsScript',
                    key: 'script',
                    script: '',
                    length: 3
                });
                request['body'] = {
                    method: 'POST',
                    data: { "projectId": this.form.get('pythonProjectId').value }
                }
                this.editorService.getAllPublishedNotebooks(request).subscribe(
                    result => {
                        if (result && result.success) {
                            this.dsLabScripts = [];
                            result['notebooks'].forEach(opt => this.dsLabScripts.push({
                                value: opt.notebookName,
                                key: opt.id.toString()
                            }));
                            this.form.controls['pythonScriptId']['options'] = this.dsLabScripts;
                            sessionStorage.setItem('dsLabScripts', JSON.stringify(this.dsLabScripts));
                            this.actionControl.emit({
                                type: 'set-ds-model',
                                key: 'pythonScriptId',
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
                                        const keys = { script: 'script', fun: 'startFunName' }
                                        this.setNotebookScriptNFunction(result, keys);
                                    }
                                },
                                error => console.log(error)
                            );
                        } else {
                            this.snackbarService.open(result.message, 'Select another project', { type: 'error' });
                        }
                    },
                    error => console.log(error)
                )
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
            else if (controlObj && controlObj[0] && controlObj[0].hasOwnProperty('name') && control.key !== 'projectId') {
                // let projectIdindex = controlObj.findIndex(ctrl => ctrl.projectId === parseInt(controlVal));
                let request = [];
                request['body'] = {
                    method: 'POST',
                    data: { "projectId": this.form.get('dsLabProjectId').value }
                }
                if (this.form.get('dsLabExecutionType').value === 'dsLabScriptRunner') {
                    this.editorService.getAllPublishedNotebooks(request).subscribe(
                        result => {
                            if (result && result.success === true) {
                                this.dsLabScripts = [];
                                result['notebooks'].forEach(opt => this.dsLabScripts.push({
                                    value: opt.notebookName,
                                    key: opt.id.toString()
                                }));
                                this.form.controls['dsLabScriptId']['options'] = this.dsLabScripts;
                                sessionStorage.setItem('dsLabScripts', JSON.stringify(this.dsLabScripts));
                                this.actionControl.emit({
                                    type: 'set-ds-model',
                                    key: 'dsLabScriptId',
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
                                                    key: 'dsLabExternalLibrary',
                                                    option: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries).map(x => x.name).toString()
                                                });
                                            } else {
                                                this.actionControl.emit({
                                                    type: 'set-option',
                                                    key: 'dsLabExternalLibrary',
                                                    option: ''
                                                });
                                            }
                                        } else {
                                            this.actionControl.emit({
                                                type: 'set-option',
                                                key: 'dsLabExternalLibrary',
                                                option: ''
                                            });
                                        }
                                    },
                                    error => console.log(error)
                                );
                            }
                            else {
                                this.form.controls['dsLabScriptId']['options'] = [];
                                this.actionControl.emit({
                                    type: 'set-ds-model',
                                    key: 'dsLabScriptId',
                                    value: '',
                                    options: []
                                });
                                this.actionControl.emit({
                                    type: 'set-dsScript',
                                    key: 'dsLabScript',
                                    script: '',
                                    length: 3
                                });
                                this.actionControl.emit({
                                    type: 'set-ds-model',
                                    key: 'dsLabFunctionName',
                                    value: '',
                                    options: []
                                });
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: 'dsLabExternalLibrary',
                                    option: ''
                                });
                                this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                    `pipelineAllData.snackBar.no_Scripts_found`) , 'Select another project', {
                                    type: 'error'
                                });
                            }
                        },
                        error => console.log(error)
                    )
                } else {
                    this.editorService.getAllNoteBookModels(request).subscribe(
                        result => {
                            if (result && result.success === true) {
                                this.dsLabModels = [];
                                result['notebookModels'].forEach(opt => this.dsLabModels.push({
                                    value: opt.modelName,
                                    key: opt.id.toString()
                                }));
                                this.form.controls['dsLabModelId']['options'] = this.dsLabModels;
                                this.actionControl.emit({
                                    type: 'set-ds-model',
                                    key: 'dsLabModelId',
                                    value: result['notebookModels'][0].id.toString(),
                                    options: this.dsLabModels
                                });
                            } else {
                                this.form.controls['dsLabModelId']['options'] = [];
                                this.actionControl.emit({
                                    type: 'set-ds-model',
                                    key: 'dsLabModelId',
                                    value: '',
                                    options: []
                                });
                                this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                    `pipelineAllData.snackBar.no_models_found`) , 'Select another project', {
                                    type: 'error'
                                });
                            }
                        },
                        error => console.log(error)
                    )
                }
            } else if (control.key === "dsLabScriptId" || control.key === "pythonScriptId") {
                let request = [];
                request['body'] = {
                    method: 'POST',
                    data: { "id": this.form.get(control.key).value }
                }
                this.editorService.getNotebookById(request).subscribe(
                    result => {
                        if (result && result.success === "true") {
                            const keys = { script: 'script', fun: 'startFunName' }
                            this.setNotebookScriptNFunction(result, control.key === "pythonScriptId" ? keys : null);
                            if (control.key === "dsLabScriptId" && JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries && JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries)) {
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: 'dsLabExternalLibrary',
                                    option: JSON.parse(JSON.parse(JSON.parse(result.notebook).customComponentscript).externalLibraries).map(x => x.name).toString()
                                });
                            } else if (control.key === "dsLabScriptId") {
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: 'dsLabExternalLibrary',
                                    option: ''
                                });
                            }
                        }
                        else {
                            this.actionControl.emit({
                                type: 'set-dsScript',
                                key: control.key === "pythonScriptId" ? 'script' : 'dsLabScript',
                                script: '',
                                length: 3
                            });
                            this.actionControl.emit({
                                type: 'set-ds-model',
                                key: control.key === "pythonScriptId" ? 'startFunName' : 'dsLabFunctionName',
                                value: '',
                                options: []
                            });
                            if (control.key === "dsLabScriptId") {
                                this.actionControl.emit({
                                    type: 'set-option',
                                    key: 'dsLabExternalLibrary',
                                    option: ''
                                });
                            }
                            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                `pipelineAllData.snackBar.no_data_in_script_found`) , 'Select another script', {
                                type: 'error'
                            });
                        }
                    },
                    error => console.log(error)
                )
            }
        }
        // if (control.isPython) {
        //     const functionName = this.form.get(control.key).value;
        //     const inputType = this.editorService.getFunctionInputTypeFromScript(functionName);
        //     this.actionControl.emit({
        //         type: 'add-input-type',
        //         key: 'funInputType',
        //         label: inputType || ''
        //     });
        // }
    }

    optionSelectionChange(event: MatOptionSelectionChange) {
        const optionValue = event.source.value
        if (event.source.selected) {
            const idx = this.selectedDataPrepSteps.findIndex(value => value === optionValue)
            idx === -1 ? this.selectedDataPrepSteps.push(optionValue) : this.selectedDataPrepSteps;
        } else {
            this.selectedDataPrepSteps = this.selectedDataPrepSteps.filter(opt => opt !== optionValue);
        }
    }

    dropDownSelectAll(event, control) {
        if (event.checked) {
            const values = []
            for (let item of control.options) {
                values.push(item.key)
            }
            this.form.controls[control.key].patchValue(values)
        } else {
            this.form.controls[control.key].patchValue([])
        }
    }

    dropDownSelectfilter(event, control) {
        const keyValue = event.target.value.trim()
        this.dataPrepSteps = JSON.parse(sessionStorage.getItem('dataPrepSteps'))
        control.options = this.dataPrepSteps;
        control.options = control.options.filter(o => o.value.toLowerCase().includes(keyValue.toLowerCase()))
        const values = [...this.selectedDataPrepSteps]
        values.filter(item => control.options.some(obj => obj.key === item));
        this.form.controls[control.key].patchValue(values)
    }

    onChangeMultipleDropdown(event, control) {
        if (!event) {
            if (control.key === 'prep_ids') {
                this.dropDownSelectInput.nativeElement.value = ''
                this.dataPrepSteps = JSON.parse(sessionStorage.getItem('dataPrepSteps'))
                control.options = this.dataPrepSteps;
                const values = this.selectedDataPrepSteps.filter(item => control.options.some(obj => obj.key === item));
                this.form.controls[control.key].patchValue(values)
                this.actionControl.emit({
                    type: 'show-dataprep',
                    value: values,
                    control
                });
            }
        }
    }

    prepValuesChecked() {
        let values = [...this.control.options]
        values = values.filter(item => this.selectedDataPrepSteps.includes(item.key));
        return this.control.options.length === values.length
    }

    onChangeAutoComplete(control, event) {
        setTimeout(() => {
            control.options = control.autoOptions.filter(option => option.toLowerCase().includes(event.target.value.toLowerCase()));
        }, 100);
    }

    copyData() {
        const selBox = document.createElement('textarea');
        selBox.style.position = 'fixed';
        selBox.style.left = '0';
        selBox.style.top = '0';
        selBox.style.opacity = '0';
        selBox.value = this.form.controls.componentInstanceIdURL.value;
        document.body.appendChild(selBox);
        selBox.focus();
        selBox.select();
        document.execCommand('copy');
        document.body.removeChild(selBox);
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.link_Copied`)  , '', { type: 'success' });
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
        const controlValue = control.accept.split(',')
        const fileName = $event.target.files[0].name;
        const fileExtension = `.${fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2)}`;
        const containsExtension = controlValue.findIndex(i => i.includes(fileExtension.trim()));
        if (containsExtension > -1) {
            this.readThis($event.target, control);
        }
    }

    onChangeAgentFile($event,control): void {
        control.fileName = $event.target.files[0].name;
        const controlValue = control.accept.split(',')
        const fileName = $event.target.files[0].name;
        const fileExtension = `.${fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2)}`;
        const containsExtension = controlValue.findIndex(i => i.includes(fileExtension.trim()));
        if (containsExtension > -1) {
            this.readAgentFile($event.target, control);
        }
    }

    removeAgentFile($event, control,index:number): void {
        control.value = ''
        control.fileName = '';
        $event.target.value = '';
        const formArray = this.form.get('outputsConfiguration') as FormArray;
        const formGroup = formArray.at(index) as FormGroup;
        const controlName = control.key;
        const formControl = formGroup.get(controlName) as FormControl;
        formControl.setValue(control.value);
        (<HTMLInputElement>document.getElementById('file-input')).value = null;
        if(formGroup.controls['agentSchemaFileName']){
            formGroup.controls['agentSchemaFileName'].setValue(control.fileName)
        }
    }

    uploadAgentClick(event:number) {
        this.agentIndexNumber = event
        let el: HTMLElement = this.myUpload.nativeElement;
        el.click();
    }

    readAgentFile(inputValue: any, control): void {
        const file: File = inputValue.files[0];
        const myReader: FileReader = new FileReader();
        const self = this;
            myReader.onloadend = (e) => {
                const result = <string>myReader.result;
                control.value = result.substr(result.indexOf('base64,') + 7);
                const formArray = this.form.get('outputsConfiguration') as FormArray;
                const formGroup = formArray.at(this.agentIndexNumber) as FormGroup;
                const controlName = control.key;
                const formControl = formGroup.get(controlName) as FormControl;
                formControl.setValue(control.value);
                if(formGroup.controls['agentSchemaFileName']){
                    formGroup.controls['agentSchemaFileName'].setValue(control.fileName)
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

    viewAgentSchema(index): void {
        const formArray = this.form.get('outputsConfiguration') as FormArray;
        this.dialog.open(SchemaViewerComponent, {
            data: {
                schema: JSON.parse(atob(formArray.controls[index]['controls'].agentSchema.value)),
                fileName: formArray.controls[index]['controls'].agentSchemaFileName.value
            },
            autoFocus: false
        });
    }

    onInputChange(index:number): void {
        const textarea =  document.getElementById(`desc-text-${index}`);
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
      }


    onUploadSchema($event, control) {
        const file: File = $event.target.files[0];
        if ((file.size / 1024 > 2048)) {
            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.file_Size_must_be_less_than_2_MB`)  , '', {
                type: 'error'
            });
            return;
        } else {
            const myReader: FileReader = new FileReader();
            myReader.onloadend = (e) => {
                const result = <string>myReader.result;
                let fileData = atob(result.split(',').pop());
                control.value = fileData
                this.form.controls[control.key].setValue(fileData);
            };
            myReader.readAsDataURL(file);
        }
    }

    uploadClick() {
        let el: HTMLElement = this.myUpload.nativeElement;
        el.click();
    }

    uploadSchema() {
        let el: HTMLElement = this.myUpload.nativeElement;
        el.click();
    }

    showTypeInfo(control) {
        let data = null
        if (this.form.get(control.key).value) {
            const schema = JSON.parse(this.form.get(control.key).value)
            const types = []
            if (schema.properties) {
                for (let item of Object.keys(schema.properties)) {
                    const key = schema.properties[item];
                    if (key && key.type) {
                        const isType = types.findIndex(type => type === key.type)
                        isType === -1 ? types.push(key.type) : types;
                    }
                }
            }
            data = { schema: this.form.get(control.key).value, types }
        }
        this.dialog.open(SchemaPropertyDialogComponent, {
            width: '70%',
            data
        });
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

    copySelectedCols(): void {
        const controlName = this.form.controls['selectedCols'] ||
            this.form.controls['selectedColumns'] ||
            this.form.controls['writerSelectedCols'] ||
            this.form.controls['sandboxWriterSelectedCols'] ||
            this.form.controls['sandboxReaderSelectedCols'] ||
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
        const firstControl = arrayControl.controls[0] as FormGroup;
        Object.keys(firstControl.controls).forEach(key => {
            firstControl.get(key)?.setValue('');
        });
        control?.properties[0].filter((e)=>{
           return e.value = ''
        })
        control.properties = [control.properties[0] ]
        this.resetControl(arrayControl.controls[0])
    }

    processCSV(fileData, control, self) {
        const data = fileData.split('\n')[0].split(',');
        this.clearFormArray(control);
        const colTypes = this.getColType(fileData.split('\n')[1].split(','));
        const propKeys = (control.key === "pyw_selectedCols") ? ['pyw_name', 'pyw_aliasName', 'pyw_colType'] : ['name', 'aliasName', 'colType'];
        for (let ind = 0; ind < data.length; ind++) {
            if (ind !== 0) {
                this.addNewRow(control);
            }
            const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['selectedColumns']) ||
                (<UntypedFormArray>self.form.controls['pyw_selectedCols']) || (<UntypedFormArray>self.form.controls['sandboxReaderSelectedCols']) ||
                (<UntypedFormArray>self.form.controls['sandboxWriterSelectedCols']) || (<UntypedFormArray>self.form.controls['writerSelectedCols']);
            const faControl = controlName.at(ind) || controlName.at(ind);
            faControl['controls'][propKeys[0]].setValue(data[ind]);
            faControl['controls'][propKeys[1]].setValue(data[ind]);
            faControl['controls'][propKeys[2]].setValue(colTypes[ind]);
        }
    }

    viewSchema(control, key): void {
        const keyValue = key === 'validation_schema' ? 'validation_fileName' : key === "dgSchemaFile" ? 'dgSchemaFileName' : key === 'gcsPrivateFile' ? 'gcsFileName' : key === 'pinot_schema' ? 'pinot_schema_fileName' : key + 'FileName';
        this.dialog.open(SchemaViewerComponent, {
            data: {
                schema: JSON.parse(atob(control.value)),
                fileName: this.form.controls[keyValue].value
            },
            autoFocus: false
        });
    }

    get getScriptShowButtons() {
        let showButton = (this.control && (this.control['showValidateButton'] || this.control['showPullScript'] || this.control['showPushScript']))
        if (this.component?.componentId === "comp_15464936690991417" && this.form?.value?.scriptExecutionType === "pythonScriptRunner") {
            showButton = false;
        }
        return showButton
    }

    uploadFile($event, control): void {
        const file: File = $event.target.files[0];
        if ((file.size / 1024 > 2048)) {
            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.file_Size_must_be_less_than_2_MB`) , '', {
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
                                `pipelineAllData.snackBar.unsupported_File_Format`)  , '', { type: 'error' });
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
                                    const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['selectedColumns'])
                                        || (<UntypedFormArray>self.form.controls['writerSelectedCols']) || (<UntypedFormArray>self.form.controls['sandboxWriterSelectedCols'])
                                        || (<UntypedFormArray>self.form.controls['pyw_selectedCols']) || (<UntypedFormArray>self.form.controls['sandboxReaderSelectedCols']);
                                    const faControl = controlName.at(i) || controlName.at(i);
                                    faControl['controls'].name.setValue(item);
                                    faControl['controls'].aliasName.setValue(item);
                                    faControl['controls'].colType.setValue(dataType);
                                }
                            } else {
                                this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                                    `pipelineAllData.snackBar.unsupported_File_Format`) , '', { type: 'error' });
                            }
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
                                if (ind !== 0) {
                                    this.addNewRow(control);
                                }
                                const controlName = (<UntypedFormArray>self.form.controls['selectedCols']) || (<UntypedFormArray>self.form.controls['selectedColumns'])
                                    || (<UntypedFormArray>self.form.controls['writerSelectedCols']) || (<UntypedFormArray>self.form.controls['sandboxWriterSelectedCols'])
                                    || (<UntypedFormArray>self.form.controls['pyw_selectedCols']) || (<UntypedFormArray>self.form.controls['sandboxReaderSelectedCols']);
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
                            `pipelineAllData.snackBar.unsupported_File_Type`)  , 'Try Again!', {
                            type: 'error'
                        });
                        break;
                }
                this.myInputVariable.nativeElement.value = '';
            };
            myReader.readAsDataURL(file);
        }
    }

    removeFile($event, control): void {
        $event.target.value = '';
        (<HTMLInputElement>document.getElementById('file-input')).value = null;
        control.fileName = '';
        control.value = '';
        this.form.controls[control.key].setValue('');
        if (this.form.controls['pemFileName']) {
            this.form.controls['pemFileName'].setValue('');
        } else if (this.form.controls['fileName']) {
            this.form.controls['fileName'].setValue('');
        } else if (this.form.controls['authFileName']) {
            this.form.controls['authFileName'].setValue('');
        } else if (this.form.controls['attachmentName']) {
            this.form.controls['attachmentName'].setValue('');
        } else if (this.form.controls['mongodbWriterSchemaFileName']) {
            this.form.controls['mongodbWriterSchemaFileName'].setValue('');
        } else if (this.form.controls['azureWriterSchemaFileName']) {
            this.form.controls['azureWriterSchemaFileName'].setValue('');
        } else if (control.key === 'gcsWriterSchema' && this.form.controls['gcsWriterSchemaFileName']) {
            this.form.controls['gcsWriterSchemaFileName'].setValue('');
        } else if (this.form.controls['esWriterSchemaFileName']) {
            this.form.controls['esWriterSchemaFileName'].setValue('');
        } else if (this.form.controls['hdfsWriterSchemaFileName']) {
            this.form.controls['hdfsWriterSchemaFileName'].setValue('');
        } else if (this.form.controls['jdbcWriterSchemaFileName']) {
            this.form.controls['jdbcWriterSchemaFileName'].setValue('');
        } else if (this.form.controls['mongodbReaderSchemaFileName']) {
            this.form.controls['mongodbReaderSchemaFileName'].setValue('');
        } else if (this.form.controls['validation_fileName']) {
            this.form.controls['validation_fileName'].setValue('');
        } else if (this.form.controls['uploadJsonName']) {
            this.form.controls['uploadJsonName'].setValue('');
        } else if (control.key === 'gcsPrivateFile' && this.form.controls['gcsFileName']) {
            this.form.controls['gcsFileName'].setValue('');
        } else if (this.form.controls['s3WriterSchemaFileName']) {
            this.form.controls['s3WriterSchemaFileName'].setValue('');
        } else if (this.form.controls['lakeWriterSchemaFileName']) {
            this.form.controls['lakeWriterSchemaFileName'].setValue('');
       }else if (this.form.controls['sandboxWriterSchemaFileName']) {
            this.form.controls['sandboxWriterSchemaFileName'].setValue('');
        }else if (this.form.controls['pinot_schema_fileName']) {
            this.form.controls['pinot_schema_fileName'].setValue('');
        } else if (this.form.controls['dgSchemaFileName']) {
            this.form.controls['dgSchemaFileName'].setValue('');
            this.actionControl.emit({
                type: 'set-sibiling-field',
                key: 'dg_schema',
                value: ''
            });
        } else if (this.form.controls['schemaFileName']) {
            this.form.controls['schemaFileName'].setValue('');
            this.form.controls['schema'].setValue('');
        }
    }

    readThis(inputValue: any, control): void {
        const file: File = inputValue.files[0];
        const myReader: FileReader = new FileReader();
        const self = this;
        if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' && control.key === 'dgSchemaFile') {
            myReader.onload = (e: any) => {
                const arrayBuffer = e.target.result;
                const workbook = xlsx.read(arrayBuffer, { type: 'array' });
                const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData: any[] = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
                const headers = jsonData[0];
                const row = jsonData[1];
                const draft07Row: { [key: string]: any } = {};
                for (let j = 0; j < headers.length; j++) {
                    const header = headers[j];
                    const value = row[j];
                    draft07Row[header] = value;
                }
                control.value = this.base64Service.encode(JSON.stringify(draft07Row));
                this.form.controls[control.key].setValue(control.value);
                self.form.controls['dgSchemaFileName'].setValue(control.fileName);
                this.setDraft07(control);
            };
            myReader.readAsArrayBuffer(file);
        } else if (file.type === 'text/csv' && control.key === 'dgSchemaFile') {
            const reader = new FileReader();
            reader.onload = async (e: any) => {
                const csvData = e.target.result;
                const jsonData = await this.convertCsvToJson(csvData);
                control.value = this.base64Service.encode(JSON.stringify(jsonData));
                this.form.controls[control.key].setValue(control.value);
                self.form.controls['dgSchemaFileName'].setValue(control.fileName);
                this.setDraft07(control);
            };
            reader.readAsText(file);
        }

        else {
            myReader.onloadend = (e) => {
                const result = <string>myReader.result;
                control.value = result.substr(result.indexOf('base64,') + 7);
                this.form.controls[control.key].setValue(control.value);
                if (self.form.controls['pemFileName']) {
                    self.form.controls['pemFileName'].setValue(control.fileName);
                } else if (self.form.controls['fileName']) {
                    self.form.controls['fileName'].setValue(control.fileName);
                } else if (self.form.controls['authFileName']) {
                    self.form.controls['authFileName'].setValue(control.fileName);
                } else if (self.form.controls['attachmentName']) {
                    self.form.controls['attachmentName'].setValue(control.fileName);
                } else if (self.form.controls['schemaFileName']) {
                    self.form.controls['schemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['mongodbWriterSchemaFileName']) {
                    self.form.controls['mongodbWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['azureWriterSchemaFileName']) {
                    self.form.controls['azureWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['mongodbReaderSchemaFileName']) {
                    self.form.controls['mongodbReaderSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['esWriterSchemaFileName']) {
                    self.form.controls['esWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['validation_fileName']) {
                    self.form.controls['validation_fileName'].setValue(control.fileName);
                } else if (self.form.controls['uploadJsonName']) {
                    self.form.controls['uploadJsonName'].setValue(control.fileName);
                } else if (self.form.controls['hdfsWriterSchemaFileName']) {
                    self.form.controls['hdfsWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['jdbcWriterSchemaFileName']) {
                    self.form.controls['jdbcWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['s3WriterSchemaFileName']) {
                    self.form.controls['s3WriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['lakeWriterSchemaFileName']) {
                    self.form.controls['lakeWriterSchemaFileName'].setValue(control.fileName);
                }else if (self.form.controls['sandboxWriterSchemaFileName']) {
                    self.form.controls['sandboxWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['dgSchemaFileName']) {
                    self.form.controls['dgSchemaFileName'].setValue(control.fileName);
                    this.setDraft07(control);
                } else if (this.control.key === 'gcsPrivateFile' && self.form.controls['gcsFileName']) {
                    self.form.controls['gcsFileName'].setValue(control.fileName);
                } else if (this.control.key === 'gcsWriterSchema' && self.form.controls['gcsWriterSchemaFileName']) {
                    self.form.controls['gcsWriterSchemaFileName'].setValue(control.fileName);
                } else if (self.form.controls['pinot_schema_fileName']) {
                    self.form.controls['pinot_schema_fileName'].setValue(control.fileName);
                }else {
                    const fileNameControl = control.key + 'Filename';
                    if (self.form.controls[fileNameControl]) {
                        self.form.controls[fileNameControl].setValue(control.fileName);
                    }
                }
                this.cdr.detectChanges();
            };
            myReader.readAsDataURL(file);
        }
    }

    async convertCsvToJson(csvData: string) {
        try {
            const jsonData = await this.convertersService.convertCsvToJson(csvData);
            return jsonData
        } catch (error) {
            console.error('Error converting CSV to JSON:', error);
        }
    }


    parseValue(value: string): any {
        value = value.replace(/"/g, '');
        if (/^-?\d*\.?\d+$/.test(value)) {
            if (value.includes('.')) {
                return parseFloat(value);
            } else {
                return parseInt(value, 10);
            }
        } else if (value.toLowerCase() === 'true') {
            return true;
        } else if (value.toLowerCase() === 'false') {
            return false;
        } else if (value.toLowerCase() === 'null') {
            return null;
        } else {
            return value;
        }
    }

    setDraft07(control) {
        const json = this.base64Service.decode(control.value)
        if (json) {
            const jsonData = JSON.parse(json).length ? JSON.parse(json) : [JSON.parse(json)];
            const jsonSchema = this.helperService.generateJsonSchema(jsonData)
            this.actionControl.emit({
                type: 'set-sibiling-field',
                key: 'dg_schema',
                value: JSON.stringify(jsonSchema, null, 2)
            });
        }
    }

    onListChange(event: any) {
        this.items = this.form.get(this.control.key)['controls'];
        if (event.startIndex === undefined) {
            return;
        }
        this.scrollIndex = event.startIndex;
    }
    copygUid() {
        const selBox = document.createElement('textarea');
        selBox.style.position = 'fixed';
        selBox.style.left = '0';
        selBox.style.top = '0';
        selBox.style.opacity = '0';
        if (this.form.controls.hasOwnProperty('gUidCopy')) {
            selBox.value = this.form.controls.gUid.value;
        }
        document.body.appendChild(selBox);
        selBox.focus();
        selBox.select();
        document.execCommand('copy');
        document.body.removeChild(selBox);
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.gUid_Copied`) , '', { type: 'success' });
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
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.ingestion_Secret_Copied`) , '', { type: 'success' });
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
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.ingestion_Id_Copied`) , '', { type: 'success' });
    }
    setEditorContent(event) {
    }
    ngOnDestroy() {
        if (this._globalVariableSubscription) {
            this._globalVariableSubscription.unsubscribe();
        }
        if (this.codeMirrorSus) {
            this.codeMirrorSus.unsubscribe()
        }
        this.destroy$.next();
        this.destroy$.complete();
    }

    pushPullPythonScript(type) {
        const dialogConfiguration = {
            type: 'Python',
            data: { pipelineId: this.pipelineId, componentInstanceId: this.component.componentInstanceId },
            pushPullType: type
        };
        const dialogRef = this.dialog.open(VcsPushPullComponent, {
            data: dialogConfiguration,
            panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
            position: { right: '0%', top: '0' },
            minWidth: '33rem',
            width: '45%',
            height: 'calc(100vh - 40px)'
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result && result.pull && result.pull.success) {
                this.form.get(this.control.key).setValue(result.pull.data.script);
                const pythonScriptFnNames = this.editorService.getFunctionNamesFromScript(result.pull.data.script);
                this.actionControl.emit({
                    type: 'add-option-data',
                    key: 'startFunName',
                    options: pythonScriptFnNames || []
                });
                this.form.get('startFunName').setValue(pythonScriptFnNames[0].key);
                this.snackbarService.open(result.pull.message, '', { type: 'success' });
            }
        })
    }

    validateScript() {
        let data = {
            pipelineId: this.pipelineId,
            componentInstanceId: this.component.componentInstanceId || '',
            script: this.form.get('script').value
        };
        this.editorService.validateScript(data).subscribe(result => {
            if (result && result.data) {
                if (JSON.parse(result.data).success === 'True') {
                    this.control['scriptValid'] = true;
                    this.actionControl.emit({
                        type: 'set-script-validity',
                        key: this.control['key'],
                        value: this.control['scriptValid']
                    });
                    this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                        `pipelineAllData.snackBar.script_is_Correct`) , '', { type: 'success' });
                } else {
                    this.control['scriptValid'] = false;
                    this.actionControl.emit({
                        type: 'set-script-validity',
                        key: this.control['key'],
                        value: this.control['scriptValid']
                    });
                    this.snackbarService.open(JSON.parse(result.data).message, '', { type: 'error' });
                }
            }
        }, error => {
            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
        });
    }

    registerSchema() {
        let data = {
            schema: this.form.get('schema')?.value || this.form.get('producerSchema')?.value,
            subject: this.form.get('producerSubject')?.value || this.form.get('subject')?.value
        }
        this.editorService.registerSchema(data).subscribe(result => {
            if (result && result.success) {
                this.snackbarService.open(result.data, '', { type: 'success' });
            } else {
                this.snackbarService.open(result.message, '', { type: 'error' });
            }
        }, error => {
            this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
        });
    }

    trimSpaces(text) {
        return text.trim();
    }

       sanitizeAndCombine(input) {
        return input
            .replace(/[^a-zA-Z]/g, '') 
            .replace(/\s+/g, ''); 
        }

    getInputName(event){
        const hasSpecialCharacters = /[^a-zA-Z0-9\s]/.test(event);
        const hasLeadingOrTrailingSpaces = event !== event.trim();
        if(hasSpecialCharacters){
            let data = this.sanitizeAndCombine(event)
            return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${data}`)
        }if(hasLeadingOrTrailingSpaces){
            let data = event.trim()
            return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${data}`)
        }
        else{
            return this.TranslatePipeService.BDBtranslateService(`pipelineAllData.inputName.${event}`)
        }
    }
}
