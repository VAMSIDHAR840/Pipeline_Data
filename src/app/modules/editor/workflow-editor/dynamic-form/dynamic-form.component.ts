import { Component, Input, OnInit, OnChanges, Output, OnDestroy, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { FormArray, UntypedFormGroup } from '@angular/forms';
import { ControlModel } from './model/control.model';
import { DynamicFormControlService } from './dynamic-form-control.service';
import { DynamicFormService } from './dynamic-form.service';
import { DynamicControlComponent } from './dynamic-control/dynamic-control.component';
import { EditorService } from '../editor.service';
import { MatTableDataSource } from '@angular/material/table';
import { Clipboard } from '@angular/cdk/clipboard';
import { RtoLDrawerAnimation } from '../../../../shared/animations/panel-slide';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { AutoCompleteService } from '../../../../core/services/autocomplete/auto-complete.service';

@Component({
    selector: 'app-dynamic-form',
    templateUrl: './dynamic-form.component.html',
    styleUrls: ['./dynamic-form.component.css'],
    providers: [DynamicFormControlService],
    animations: [RtoLDrawerAnimation]
})
export class DynamicFormComponent implements OnInit, OnChanges, OnDestroy {
    form: UntypedFormGroup;
    subscriber: any;
    originalControls: any;
    payLoad: any;
    inEvents: number;
    outEvents: number;
    metadataInfo;
    openPrivew: 'open' | 'closed' = 'closed';
    tempArray: ControlModel<any>[];
    tempArrayRuleType: any = [];
    tempArrayType: any = [];
    dataPreps = {
        id: '',
        prperation: []
    };
    websocketUrl: string;
    isCopied: boolean = false;
    tempArraySecond: ControlModel<any>[];
    tempArrayDriver: ControlModel<any>[];
    tempArrayThird: ControlModel<any>[];
    tempArrayFourth: ControlModel<any>[];
    @Input() controls: ControlModel<any>[] = [];
    @Input() component: ControlModel<any>[] = [];
    @Input() pipelineId: ControlModel<any>[] = [];
    dataPrepTableData = new MatTableDataSource<any>([]);
    @Output('onSubmit') sendFormData: EventEmitter<any> = new EventEmitter<any>();
    @Output('checkScript') sendScriptFlag: EventEmitter<any> = new EventEmitter<any>();
    @Output('onInOutSubmit') sendCompData: EventEmitter<any> = new EventEmitter<any>();
    @Output('onFlowChartInputChange') sendInputCompData: EventEmitter<any> = new EventEmitter<any>();
    @Output('deleteLink') delFCLink: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild(DynamicControlComponent) dynamicControlComponent: DynamicControlComponent

    constructor(private dynamicFormService: DynamicFormControlService,
        private dynamicFormNCService: DynamicFormService,
        private editorService: EditorService,
        private snackbarService: SnackBarService,
        private changeDetectorRef: ChangeDetectorRef,
        private clipboard: Clipboard,
        private TranslatePipeService:TranslatePipeService,
        private autoComplete:AutoCompleteService
    ) { }

    private onSubmit() {
        return (this.form.valid) ? { isValid: true, data: this.form.value } : { isValid: false };
    }

    private setFormControl(controls) {
        this.form = this.dynamicFormService.toFormGroup(controls);
        const result = this.onSubmit();
        this.sendFormData.emit(result);
        this.subscriber = this.form.valueChanges.subscribe(data => {
            this.changeDetectorRef.detectChanges();
            const result = this.onSubmit();
            this.sendFormData.emit(result);
            this.payLoad = data;
        });
    }

    openClosePrivew() {
        this.openPrivew = this.openPrivew === 'open' ? 'closed' : 'open';
    }

    ngOnChanges(changes) {
        this.metadataInfo = '';
        this.setFormControl(changes.controls.currentValue);
        this.originalControls = JSON.stringify(changes.controls.currentValue);
        this.createWebsocketProduceURL()
        this.editorService.getComponentMetaData(this.component['data']?.type?.componentId).subscribe((res)=>{
           if(res?.data && res?.data.length && res?.success){
            this.autoComplete.setMetaData(res.data)
           }
        })
    }

    ngOnInit() {
        this.setFormControl(this.controls);
        this.originalControls = JSON.stringify(this.controls);
    }

    createWebsocketProduceURL() {
        this.websocketUrl = ''
        if (this.component['data']['type']['componentId'] === 'comp_15319949855262299' && this.form.value.gUid) {
            const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
            this.websocketUrl = `${wsProtocol}://${window.location.host}/dpws/ws?guid=${this.form.value.gUid}&ingestionId=${this.form.value.ws_ingestionId}&ingestionSecret=${this.form.value.ws_ingestionSecret}&spaceKey=${sessionStorage['bvz_spacekey']}`;
        }
    }

    copyWebsocketUrl() {
        this.clipboard.copy(this.websocketUrl);
        this.isCopied = true
        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.URL_Copied`), '', { type: 'success' });
        setTimeout(() => {
            this.isCopied = false;
        }, 2000);
    }

    identify(index, control) {
        return control['key'];
    }

    private setOriginalControl($event) {
        $event.controls.forEach(ctrl => {
            const idx = this.controls.findIndex(c => c.key === ctrl.key);
            if (idx !== -1) {
                this.controls.splice(idx, 1);
                this.form.removeControl(ctrl.key);
            }
        });
        this.sendInputCompData.emit({
            in: 1,
            out: 1
        })
    }

    private removeConfigControl($event) {
        $event.controlNames.forEach(ctrlName => {
            const idx = this.controls.findIndex(c => c.key === ctrlName);
            if (idx !== -1) {
                this.controls.splice(idx, 1);
                this.form.removeControl(ctrlName);
            }
        })
    }
    private addConfigControl($event) {
        let count = this.controls.findIndex((c) => c.key === $event.key);
        this.setFormValue($event, count);
    }

    private addSnsControl($event) {
        let count = this.controls.findIndex((c) => c.key === $event.key);
        this.setFormValue($event, count);
        this.sendInputCompData.emit({
            in: 1,
            out: 1
        });
    }

    private addBlobeControl($event) {
        let count = this.controls.findIndex((c) => c.key === $event.key);
        this.setFormValue($event, count);
        this.sendInputCompData.emit({
            in: 1,
            out: 1
        });
    }


    private setOption($event) {
        this.form.controls[$event.key].setValue($event.option);
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.option;
    }

    private setDSScript($event) {
        this.form.controls[$event.key].setValue($event.script);
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.script;
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)]['rows'] = $event.length;
    }

    private setIngestion($event) {
        $event.keys.forEach((key, index) => {
            this.form.controls[key].setValue($event.options[index]);
            this.controls[this.controls.findIndex(ctrl => ctrl.key === key)].value = $event.options[index];
        });
    }

    private setApiData($event) {
        $event.keys.forEach((key, index) => {
            if (key === 'ws_ingestionId' || key === 'ws_ingestionSecret') {
                $event.options['ingestionId'] ? this.form.controls['ws_ingestionId'].setValue($event.options['ingestionId']) : this.form.controls;
                $event.options['ingestionSecret'] ? this.form.controls['ws_ingestionSecret'].setValue($event.options['ingestionSecret']) : this.form.controls;
                this.controls[this.controls.findIndex(ctrl => ctrl.key === key)].value = $event.options[key];
            } else {
                this.form.controls[key].setValue($event.options[key]);
                this.controls[this.controls.findIndex(ctrl => ctrl.key === key)].value = $event.options[key];
            }
        });
    }

    private setDsModel($event) {
        this.form.controls[$event.key].setValue($event.value);
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.value;
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].options = $event.options;
    }

    private setDatabaseName($event){
        this.form.controls[$event.key].setValue($event.value);
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.value;
        this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].options = $event.options;
    }

    private addDatasetPrep($event) {
        if ($event.value) {
            this.form.controls[$event.key].setValue($event.value);
            this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.value;
            this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].options = $event.options;
        } else {
            this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].options = $event.options;
        }
    }

    private addNewSecondControl($event) {
        if (this.tempArraySecond && this.tempArraySecond.length > 0) {
            let controls = this.controls;
            this.tempArraySecond.forEach(ta => {
                if (controls.indexOf(ta) > -1) {
                    controls.splice(controls.indexOf(ta), 1);
                }
            });
        }
        let count = this.controls.findIndex((c) => c.key === $event.key);
        const tempDriverControl = this.controls[count]
        let fileTypes = ['dataTypeJson', 'fileTypeParquet', 'dataTypeAvro', 'fileTypeXML', 'fileTypeORC']
        let queryTypes = ['read_optimized','snapshot','incremental']
        let writeQueryType = ['hudiQueryType']
        let storageType = ['sandboxReaderFileFormat','getSandboxDatasetByType']
        if(queryTypes.includes(tempDriverControl.value) || writeQueryType.includes(tempDriverControl.key)){
            this.controls.forEach((data,index)=> {
                if(data.key === 'timeTravelInstant'){
                    this.controls.splice(index,1)
                }
            })
        }
        if(fileTypes.includes(tempDriverControl.value) || storageType.includes(tempDriverControl.key)){
            this.controls.forEach((data,index)=> {
                if(data.key === 'customHeader'){
                    this.controls.splice(index,1)
                }
            })
        }
        if (tempDriverControl.value === 'fileTypeCSV' && tempDriverControl.isContainsNestedControl) {
            const fileTypeIdx = tempDriverControl.options.findIndex(o => o.key === 'fileTypeCSV');
            if (fileTypeIdx > -1) {
                const csvControl = tempDriverControl.options[fileTypeIdx]['controlSet'] || []
                if (csvControl && csvControl.length > 0) {
                    const headerIdx = csvControl.findIndex(csv => csv.isContainsNestedControl && csv.key === "header")
                    if (headerIdx > -1) {
                        const options: Array<any> = csvControl[headerIdx].options;
                        const index = options.findIndex((o) => o.key === false);
                        const controlSet = csvControl[headerIdx].options[index]['controlSet'] || [];
                        const controlsArray = this.dynamicFormNCService.getControls(controlSet);
                        $event.controls.splice((headerIdx + 1), 0, controlsArray[0]);
                    }
                }
            }
        }
        const tempIndex = this.controls.findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl1') && temp['isTempControl1']) {
                return true;
            }
        });
        const tempControl = this.controls[tempIndex];
        if (tempControl && tempControl['data'] && tempControl['isTempControl1']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    this.controls.splice(idx, 1);
                    this.form.removeControl(c.key);
                }
            });
        }
        $event.controls.forEach(c => {
            if (this.form.get(c.key)) {
                this.form.removeControl(c.key);
            }
        });
        this.setFormValue($event, count);
        this.tempArraySecond = $event.controls;
    }

    private addDriverControl($event) {
        if (this.tempArrayDriver && this.tempArrayDriver.length > 0) {
            let controls = this.controls;
            this.tempArrayDriver.forEach(ta => {
                if (controls.indexOf(ta) > -1) {
                    if (ta.options && ta.options.length > 0) {
                        ta.options.forEach(option => {
                            if (option.controlSet && option.controlSet.length > 0) {
                                option.controlSet.forEach(optionControl => {
                                    const idx = controls.findIndex(cntrl => cntrl.key === optionControl.key)
                                    if (idx > -1) {
                                        this.form.removeControl(controls[idx].key);
                                        controls.splice(idx, 1)
                                    }
                                });
                            }
                        });
                    }
                    this.form.removeControl(controls[controls.indexOf(ta)].key);
                    controls.splice(controls.indexOf(ta), 1);
                }
            });
        }
        let count = this.controls.findIndex((c) => c.key === $event.key);
        const tempIndex = this.controls.findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControlDriver') && temp['isTempControlDriver']) {
                return true;
            }
        });
        const tempControl = this.controls[tempIndex];
        if (tempControl && tempControl['data'] && tempControl['isTempControlDriver']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    if (c.options && c.options.length > 0) {
                        c.options.forEach(option => {
                            if (option.controlSet && option.controlSet.length > 0) {
                                option.controlSet.forEach(optionControl => {
                                    const idx = this.controls.findIndex(cntrl => cntrl.key === optionControl.key)
                                    if (idx > -1) {
                                        if (this.controls[idx].key && this.form.get(this.controls[idx].key)) {
                                            this.form.removeControl(this.controls[idx].key);
                                        }
                                        this.controls.splice(idx, 1)
                                    }
                                });
                            }
                        });
                    }
                    this.controls.splice(idx, 1);
                    this.form.removeControl(c.key);
                }
            });
        }
        $event.controls.forEach(c => {
            if (this.form.get(c.key)) {
                this.form.removeControl(c.key);
            }
        });
        this.setFormValue($event, count);
        this.tempArrayDriver = $event.controls;
    }

    private addNewThirdControl($event) {
        if (this.tempArrayThird && this.tempArrayThird.length > 0) {
            let controls = this.controls;
            this.tempArrayThird.forEach(ta => {
                if (controls.indexOf(ta) > -1) {
                    controls.splice(controls.indexOf(ta), 1);
                }
            });
        }
        let count = this.controls.findIndex((c) => c.key === $event.key);
        const tempIndex = this.controls.findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl2') && temp['isTempControl2']) {
                return true;
            }
        });
        const tempControl = this.controls[tempIndex];
        if (tempControl && tempControl['data'] && tempControl['isTempControl2']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    this.controls.splice(idx, 1);
                    this.form.removeControl(c.key);
                }
                if (c.hasOwnProperty('isContainsNestedControl') && c.isContainsNestedControl) {
                    c.options.forEach(nest => {
                        nest.controlSet.forEach(prop => {
                            const idxProp = this.controls.findIndex((c2) => c2.key === prop.key);
                            if (idxProp !== -1) {
                                this.controls.splice(idxProp, 1);
                                this.form.removeControl(prop.key);
                            }
                            if (prop.hasOwnProperty('isContainsNestedControl') && prop.isContainsNestedControl) {
                                prop.options.forEach(nestedprop => {
                                    if (nestedprop.controlSet) {
                                        nestedprop.controlSet.forEach(np => {
                                            const idxNestedProp = this.controls.findIndex((c2) => c2.key === np.key);
                                            if (idxNestedProp !== -1) {
                                                this.controls.splice(idxNestedProp, 1);
                                                this.form.removeControl(np.key);
                                            }
                                        });
                                    }
                                });
                            }
                        })
                    });
                }
            });
        }
        $event.controls.forEach(c => {
            if (this.form.get(c.key)) {
                this.form.removeControl(c.key);
            }
        });
        this.setFormValue($event, count);
        this.tempArrayThird = $event.controls;
    }

    private addNewFourthControl($event) {
        if (this.tempArrayFourth && this.tempArrayFourth.length > 0) {
            let controls = this.controls;
            this.tempArrayFourth.forEach(ta => {
                if (controls.indexOf(ta) > -1) {
                    controls.splice(controls.indexOf(ta), 1);
                }
            });
        }
        let count = this.controls.findIndex((c) => c.key === $event.key);
        const tempIndex = this.controls.findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl3') && temp['isTempControl3']) {
                return true;
            }
        });
        const tempControl = this.controls[tempIndex];
        if (tempControl && tempControl['data'] && tempControl['isTempControl3']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    this.controls.splice(idx, 1);
                    this.form.removeControl(c.key);
                }
                if (c.hasOwnProperty('isContainsNestedControl') && c.isContainsNestedControl) {
                    c.options.forEach(nest => {
                        nest.controlSet.forEach(prop => {
                            const idxProp = this.controls.findIndex((c2) => c2.key === prop.key);
                            if (idxProp !== -1) {
                                this.controls.splice(idxProp, 1);
                                this.form.removeControl(prop.key);
                            }
                            if (prop.hasOwnProperty('isContainsNestedControl') && prop.isContainsNestedControl) {
                                prop.options.forEach(nestedprop => {
                                    if (nestedprop.controlSet) {
                                        nestedprop.controlSet.forEach(np => {
                                            const idxNestedProp = this.controls.findIndex((c2) => c2.key === np.key);
                                            if (idxNestedProp !== -1) {
                                                this.controls.splice(idxNestedProp, 1);
                                                this.form.removeControl(np.key);
                                            }
                                        });
                                    }
                                });
                            }
                        })
                    });
                }
            });
        }
        $event.controls.forEach(c => {
            if (this.form.get(c.key)) {
                this.form.removeControl(c.key);
            }
        });
        this.setFormValue($event, count);
        this.tempArrayFourth = $event.controls;
    }

    private addNewControl($event) {
        // for fileFormate keeping seperate array
        // remove controls that are present in this.tempArray;
        if (this.tempArray && this.tempArray.length > 0) {
            let controls = this.controls;
            this.tempArray.forEach(ta => {
                const idx = controls.findIndex(c => c.key === ta.key)
                if (idx > -1) {
                    controls.splice(idx, 1);
                }
            });
        }
        let count = this.controls.findIndex((c) => c.key === $event.key);
        const tempDriverControl = this.controls[count]
        if (tempDriverControl.value === 'fileTypeCSV' && tempDriverControl.isContainsNestedControl) {
            const fileTypeIdx = tempDriverControl.options.findIndex(o => o.key === 'fileTypeCSV');
            if (fileTypeIdx > -1) {
                const csvControl = tempDriverControl.options[fileTypeIdx]['controlSet'] || []
                if (csvControl && csvControl.length > 0) {
                    const headerIdx = csvControl.findIndex(csv => csv.isContainsNestedControl && csv.key === "header")
                    if (headerIdx > -1) {
                        const options: Array<any> = csvControl[headerIdx].options;
                        const index = options.findIndex((o) => o.key === false);
                        const controlSet = csvControl[headerIdx].options[index]['controlSet'] || [];
                        const controlsArray = this.dynamicFormNCService.getControls(controlSet);
                        $event.controls.splice((headerIdx + 1), 0, controlsArray[0]);
                    }
                }
            }
        }
        if (tempDriverControl.key === 'driver' && tempDriverControl.isContainsNestedControl) {
            const idx = tempDriverControl.options.findIndex(opn => opn.key === 'snowflake');
            if (idx > -1) {
                const controlSet = tempDriverControl.options[idx]['controlSet'] || [];
                if (tempDriverControl.value !== 'snowflake' && controlSet.length > 0) {
                    controlSet.forEach(control => {
                        const index = this.controls.findIndex((c1) => c1.key === control.key);
                        if (index !== -1) {
                            this.controls.splice(index, 1);
                            this.form.removeControl(control.key);
                        }
                    });
                }
            }
        }
        const tempIndex = this.controls.findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl') && temp['isTempControl']) {
                return true;
            }
        });
        const tempControl = this.controls[tempIndex];
        /* Initally at the rendering time we are passing all the controls in the 'originalControls'
         * So we need to clear it form the list using the tempControl
         * (Need to optimise this code)
         * This data comes from the "meta-form.service.ts" file
         * */
        if (tempControl && tempControl['data'] && tempControl['isTempControl']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    this.controls.splice(idx, 1);
                    this.form.removeControl(c.key);
                }
            });
        }
        if (this.component['data']['type']['componentId'] === 'comp_15429708103189102') {
            if (this.controls.length === 1) {
                this.setFormValue($event, count);
            } else {
                let ci = {};
                let cJson = {};
                for (let ctrl of this.controls) {
                    switch (ctrl.key) {
                        case 'splitType': ctrl.value = this.form.controls[ctrl.key].value;
                            const oIndex = ctrl.options.findIndex(c => c.key === ctrl.value);
                            const csIndex = ctrl.options[oIndex].controlSet.findIndex(cs => cs.controlType === 'iterable');
                            cJson = ctrl.options[oIndex].controlSet[csIndex].properties[0].find(ctrl => ctrl.key === 'condition');
                            ci = this.dynamicFormNCService.getControls([cJson]);
                            ci[0]['value'] = '';
                            break;
                        case 'outputsConfiguration':
                            let confValue = [];
                            if (this.form.controls[ctrl.key]) {
                                confValue = this.form.controls[ctrl.key].value;
                                confValue.forEach(cv => cv.condition = '');
                                const formArray = this.form.get(ctrl.key) as FormArray;
                                formArray.controls.forEach(control => {
                                    control.get('condition').setValue([]);
                                });
                            }
                            const idx = $event.controls.findIndex(ctrl => ctrl.key === 'outputsConfiguration');
                            const tempProperty = $event.controls[idx].properties[0];
                            $event.controls[idx].properties = [];
                            const i = tempProperty.findIndex(tp => tp.key === 'outEvent');
                            confValue.forEach(cv => {
                                let oProp = Object.assign({}, tempProperty[i]);
                                let cProp = Object.assign({}, ci[0]);
                                oProp.value = cv.outEvent;
                                oProp.options = { key: cv.outEvent, value: cv.outEvent.split('_')[0] };
                                const obj = [];
                                obj.push(oProp, cProp);
                                $event.controls[idx].properties.push(obj);
                            });
                            ctrl.properties.forEach(c => {
                                const cIndex = c.findIndex(conCtrl => conCtrl.key === 'condition');
                                c[cIndex] = cJson;
                            });
                            $event.controls[idx].value = confValue;
                            this.form.addControl(ctrl.key, this.dynamicFormService.addIterableControl($event.controls[idx]));
                            break;
                    }
                };
            }
        } else {
            $event.controls.forEach(c => {
                if (this.form.get(c.key)) {
                    this.form.removeControl(c.key);
                    // this.controls.splice(this.controls.findIndex((c1) => c1.key === c.key), 1);
                }
            });
            this.setFormValue($event, count);
            this.tempArray = $event.controls;
        }
    }

    private addRuleTypeControl($event) {
        if (this.tempArrayRuleType && this.tempArrayRuleType.length > 0) {
            const taindex = this.tempArrayRuleType.findIndex(ta => ta.mainIdx === $event.mainIdx);
            if (taindex !== -1) {
                let controls = this.controls[0].properties[$event.mainIdx];
                // controls = $event.controls;
                const formControl = this.form.get('dataLossProtections')['controls'][$event.mainIdx]
                this.tempArrayRuleType[taindex].controls.forEach(ta => {
                    if (controls.indexOf(ta) > -1) {
                        if (ta.options && ta.options.length > 0) {
                            ta.options.forEach(option => {
                                if (option.isContainsNestedControl && option.controlSet.length > 0) {
                                    option.controlSet.forEach(optionControl => {
                                        const idx = controls.findIndex(cntrl => cntrl.key === optionControl.key)
                                        if (idx > -1) {
                                            if (controls[idx].key && formControl.get(controls[idx].key)) {
                                                formControl.removeControl(controls[idx].key);
                                            }
                                            controls.splice(idx, 1)
                                        }
                                    });
                                }
                            });
                        }
                        if (controls[controls.indexOf(ta)].key && formControl.get(controls[controls.indexOf(ta)].key)) {
                            formControl.removeControl(controls[controls.indexOf(ta)].key);
                        }
                        controls.splice(controls.indexOf(ta), 1);
                    }
                });
                controls = controls.concat($event.controls)
                this.tempArrayRuleType[taindex]['controls'] = $event.controls;
            } else {
                this.tempArrayRuleType.push({
                    mainIdx: $event.mainIdx,
                    controls: $event.controls
                });
            }
        } else {
            this.tempArrayRuleType.push({
                mainIdx: $event.mainIdx,
                controls: $event.controls
            });
        }
        let count = this.controls[0].properties[$event.mainIdx].findIndex((c) => c.key === $event.key);
        const tempIndex = this.controls[0].properties[$event.mainIdx].findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl') && temp['isTempControl']) {
                return true;
            }
        });
        const tempControl = this.controls[0].properties[$event.mainIdx][tempIndex];
        /* Initally at the rendering time we are passing all the controls in the 'originalControls'
         * So we need to clear it form the list using the tempControl
         * (Need to optimise this code)
         * This data comes from the "meta-form.service.ts" file
         * */
        if (tempControl && tempControl['data'] && tempControl['isTempControl']) {
            const formControl = this.form.get('dataLossProtections')['controls'][$event.mainIdx]
            const controls = this.controls[0].properties[$event.mainIdx]
            tempControl['data'].forEach(c => {
                const idx = controls.findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    if (c.options && c.options.length > 0) {
                        c.options.forEach(option => {
                            if (option.isContainsNestedControl && option.controlSet.length > 0) {
                                option.controlSet.forEach(optionControl => {
                                    const idx = controls.findIndex(cntrl => cntrl.key === optionControl.key)
                                    if (idx > -1) {
                                        if (controls[idx].key && formControl.get(controls[idx].key)) {
                                            formControl.removeControl(controls[idx].key);
                                        }
                                        controls.splice(idx, 1)
                                    }
                                });
                            }
                        });
                    }
                    controls.splice(idx, 1);
                    formControl.removeControl(c.key);
                }
            });
            this.controls[0].properties[$event.mainIdx] = controls
        }
        $event.controls.forEach(c => {
            if (this.form.get('dataLossProtections')['controls'][$event.mainIdx].get($event.key)) {
                this.form.get('dataLossProtections')['controls'][$event.mainIdx].removeControl(c.key);
                // this.controls.splice(this.controls.findIndex((c1) => c1.key === c.key), 1);
            }
        });
        // this.setFormValue($event, count);
        $event.controls.forEach(ctrl => {
            this.form.get('dataLossProtections')['controls'][$event.mainIdx].addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
            count++;
            this.controls[0].properties[$event.mainIdx].splice(count, 0, ctrl);
        });
    }

    private addTypeControl($event) {
        if (this.tempArrayType && this.tempArrayType.length > 0) {
            const taindex = this.tempArrayType.findIndex(ta => ta.mainIdx === $event.mainIdx);
            if (taindex !== -1) {
                let controls = this.controls[0].properties[$event.mainIdx];
                // controls = $event.controls;
                const formControl = this.form.get('dataLossProtections')['controls'][$event.mainIdx]
                this.tempArrayType[taindex].controls.forEach(ta => {
                    if (controls.indexOf(ta) > -1) {
                        if (controls[controls.indexOf(ta)].key && formControl.get(controls[controls.indexOf(ta)].key)) {
                            formControl.removeControl(controls[controls.indexOf(ta)].key);
                        }
                        controls.splice(controls.indexOf(ta), 1);
                    }
                });
                controls = controls.concat($event.controls)
                this.tempArrayType[taindex]['controls'] = $event.controls;
            } else {
                this.tempArrayType.push({
                    mainIdx: $event.mainIdx,
                    controls: $event.controls
                });
            }
        } else {
            this.tempArrayType.push({
                mainIdx: $event.mainIdx,
                controls: $event.controls
            });
        }
        let count = this.controls[0].properties[$event.mainIdx].findIndex((c) => c.key === $event.key);
        const tempIndex = this.controls[0].properties[$event.mainIdx].findIndex((temp) => {
            if (temp.hasOwnProperty('isTempControl1') && temp['isTempControl1']) {
                return true;
            }
        });
        const tempControl = this.controls[0].properties[$event.mainIdx][tempIndex];
        if (tempControl && tempControl['data'] && tempControl['isTempControl1']) {
            tempControl['data'].forEach(c => {
                const idx = this.controls[0].properties[$event.mainIdx].findIndex((c1) => c1.key === c.key);
                if (idx !== -1) {
                    this.controls[0].properties[$event.mainIdx].splice(idx, 1);
                    this.form.get('dataLossProtections')['controls'][$event.mainIdx].removeControl(c.key);
                }
            });
        }
        $event.controls.forEach(c => {
            if (this.form.get('dataLossProtections')['controls'][$event.mainIdx].get($event.key)) {
                this.form.get('dataLossProtections')['controls'][$event.mainIdx].removeControl(c.key);
                // this.controls.splice(this.controls.findIndex((c1) => c1.key === c.key), 1);
            }
        });
        $event.controls.forEach(ctrl => {
            this.form.get('dataLossProtections')['controls'][$event.mainIdx].addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
            count++;
            this.controls[0].properties[$event.mainIdx].splice(count, 0, ctrl);
        });
    }

    private setFormValue($event, count) {
        $event.controls.forEach(ctrl => {
            if (ctrl.isIterable || ctrl.isNestedIterable) {
                this.form.addControl(ctrl.key, this.dynamicFormService.addIterableControl(ctrl));
                count++; this.controls.splice(count, 0, ctrl);
            } else {
                this.form.addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
                count++; this.controls.splice(count, 0, ctrl);
            }
        });
        for (const [k1, v1] of Object.entries(this.form.controls)) {
            const idx = this.controls.findIndex((c1) => c1.key === k1);
            if (idx === -1) {
                this.form.removeControl(k1);
            }
        }
    }

    private addOptionData($event) {
        const idx = this.controls.findIndex((c) => c.key === $event.key);
        if (idx !== -1 && this.controls[idx].controlType !== 'textbox') {
            this.controls[idx].options = $event.options;
        }
    }

    private addFieldsData($event) {
        $event.keyList.forEach(key => {
            const idx = this.controls.findIndex(c => c.key === key);
            if (idx !== -1 && this.controls[idx].controlType !== 'iterable' && this.controls[idx].isStreamer) {
                this.controls[idx].options = $event.options;
            } else {
                this.controls[idx].properties.forEach(prop => {
                    prop.forEach(p => {
                        if (p.hasOwnProperty('isStreamer') && p.isStreamer) {
                            p.options = $event.options;
                        }
                    })
                })
            }
        })
    }

    // private checkFieldsData($event) {
    //     const idx = this.controls.findIndex(c => c.key === 'windowField');
    //     let windowFieldOptions = [];
    //     $event.options.forEach(opt => {
    //         if (idx !== -1 && opt.fieldType === 'datetime') {
    //             windowFieldOptions.push({
    //                 key: opt.fieldName,
    //                 value: opt.fieldName
    //             });
    //         }
    //     });
    //     this.controls[idx].options = windowFieldOptions;
    // }

    private addInputType($event) {
        const idx = this.controls.findIndex((c) => c.key === $event.key);
        if (idx !== -1) {
            this.form.controls[$event.key].setValue('');
            if ($event.label !== '') {
                this.controls[idx].label = (this.controls[idx].label.includes(' for ') ? this.controls[idx].label.split(' for ')[0] : this.controls[idx].label) + ' for ' + $event.label;
                this.controls[idx].disabled = false;
            } else {
                this.controls[idx].label = this.controls[idx].label.split(' for ')[0];
                this.controls[idx].disabled = true;
            }
        }
    }

    private addDatasetData($event) {
        let connectorType = this.controls[this.controls.findIndex(ctrl => ctrl.key === 'connectorType')].value;
        switch (connectorType) {
            // case 'ServiceNow': this.form.controls['datasetId'].setValue($event.data.serviceId); break;
            case 'GoogleAnalytics': this.form.controls['id'].setValue(JSON.parse($event.data.query).viewid); break;
        }
        this.controls.forEach(ctrl => {
            switch (ctrl.key) {
                case 'startDate': ctrl.value = JSON.parse($event.data.query).startdate;
                    this.form.controls['startDate'].setValue(ctrl.value);
                    break;
                case 'endDate': ctrl.value = JSON.parse($event.data.query).enddate;
                    this.form.controls['endDate'].setValue(ctrl.value);
                    break;
                case 'datasetIdGA': ctrl.value = $event.data.dataSource.dataSourceID;
                    this.form.controls['datasetIdGA'].setValue(ctrl.value);
                    break;
                case 'datasetIdSN': ctrl.value = $event.data.dataSource.dataSourceID;
                    this.form.controls['datasetIdSN'].setValue(ctrl.value);
                    break;
                case 'metrics': ctrl.value = JSON.parse($event.data.query).metrics;
                    this.form.controls['metrics'].setValue(ctrl.value);
                    break;
                case 'dimentions': ctrl.value = JSON.parse($event.data.query).dimensions;
                    this.form.controls['dimentions'].setValue(ctrl.value);
                    break;
                case 'domain': ctrl.value = window["base_url"] || ctrl.value;
                    this.form.controls['domain'].setValue(window["base_url"] || ctrl.value);
                    break;
                case 'query': ctrl.value = JSON.parse($event.data.query).query;
                    this.form.controls['query'].setValue(ctrl.value);
                    break;
                case 'columns': ctrl.value = JSON.parse($event.data.query).columns;
                    this.form.controls['columns'].setValue(ctrl.value);
                    break;
            }
        });
    }

    private setIterableControl($event) {
        const idx = this.controls.findIndex((c) => c.key === 'inputArgument');
        const valueIndex = this.controls[idx].properties[$event.index].findIndex(pc => pc.key === 'value');
        const tempVar = Object.assign({}, this.controls[idx].properties[$event.index][valueIndex]);
        const tempArray = [];
        tempArray.push(this.controls[idx].properties[$event.index][0]);
        tempVar.readonly = $event.value;
        tempArray.push(tempVar);
        this.controls[idx].properties[$event.index] = tempArray;
    }

    setSandboxSheetName(event) {
        if (event && this.form.value.sandboxReaderFileFormat === "fileTypeExcel") {
            const idx = this.controls.findIndex(c => c.key === event.key);
            if (idx > -1) {
                let request = this.controls[idx]['dynamicOption']['request'];
                request.url = window["base_url"];
                request.body = { method: 'POST', data: { "sandboxId": this.form.value[event.control.key] } };
                this.dynamicControlComponent.controlLoader = true;
                this.controls[idx].options = []
                this.form.get(event.key).setValue('')
                this.editorService.getExcelSheetName(request).subscribe(result => {
                    if (result.success) {
                        const sheetNames = []
                        if (result.sheetNames && result.sheetNames.length) {
                            result.sheetNames.forEach(name => sheetNames.push({ key: name, value: name }))
                            this.controls[idx].options = sheetNames
                        }
                        this.controls[idx]['dynamicOption']['response']['binding'] = result.sheetNames
                    } else {
                        this.snackbarService.open(this.TranslatePipeService.BDBtranslateService(
                            `pipelineAllData.snackBar.sheet_Names_not_found`), '', { type: 'error' });
                    }
                    this.dynamicControlComponent.controlLoader = false;
                })
            }
        }
    }


    actionControl($event) {
        switch ($event.type) {
            case 'add-control': this.addNewControl($event);
                break;
            case 'add-control-second': this.addNewSecondControl($event);
                break;
            case 'add-control-third': this.addNewThirdControl($event);
                break;
            case 'add-control-fourth': this.addNewFourthControl($event);
                break;
            case 'add-ruleType-control': this.addRuleTypeControl($event);
                break;
            case 'add-driver-control': this.addDriverControl($event);
                break;
            case 'add-type-control': this.addTypeControl($event);
                break;
            case 'add-sns-control': this.addSnsControl($event);
                break;
            case 'add-blobe-control': this.addBlobeControl($event);
                break;
            case 'remove-control': this.setOriginalControl($event);
                break;
            case 'add-config-control': this.addConfigControl($event);
                break;
            case 'remove-config-control': this.removeConfigControl($event);
                break;
            case 'add-option-data': this.addOptionData($event);
                break;
            case 'add-fields-data': this.addFieldsData($event);
                break;
            // case 'check-fields-data': this.checkFieldsData($event);
            //     break;
            case 'add-input-type': this.addInputType($event);
                break;
            case 'add-dataset-data': this.addDatasetData($event);
                break;
            case 'add-dataset-prep': this.addDatasetPrep($event);
                break;
            case 'meta-info': this.resetMetaInfo($event);
                break;
            case 'set-iterable-control': this.setIterableControl($event);
                break;
            case 'set-option': this.setOption($event);
                break;
            case 'set-dsScript': this.setDSScript($event);
                break;
            case 'set-ds-model': this.setDsModel($event);
                break;
            case 'set-ingestion': this.setIngestion($event);
                break;
            case 'set-api-data': this.setApiData($event);
                break;
            case 'set-script-validity': this.setScriptValidState($event);
                break;
            case 'set-sibiling-field': this.setSibilingField($event);
                break;
            case 'show-dataprep': this.getDataPrep($event);
                break;
            case 'set-sandbox-sheetNames': this.setSandboxSheetName($event);
                break;
            case 'set-dbname': this.setDatabaseName($event);
                break;
        }
    }

    getDataPrep($event) {
        this.dataPreps.id = this.component['id'];
        this.dataPreps.prperation = [];
        if ($event.value && $event.value.length) {
            for (let i = 0; i < $event.value.length; i++) {
                const value = $event.value[i];
                this.editorService.dataPrepList({ prepId: value.toString() }).subscribe(result => {
                    if (result && result.length) {
                        for (let item of result) {
                            if (!item.isDeleted) {
                                const column: any = JSON.parse(item.data);
                                const data = {
                                    id: $event.value[i],
                                    prep: $event.control.options.find(o => o.key == value).value,
                                    step: item.action ? item.action : [],
                                    column: column.columnNames ? column.columnNames[0] : '--'
                                }
                                this.dataPreps.prperation.push(data);
                                this.dataPrepTableData = new MatTableDataSource<any>(this.dataPreps.prperation);
                            }
                        }
                    }
                })
            }
        } else {
            this.dataPrepTableData = new MatTableDataSource<any>([]);
        }
    }

    setScriptValidState($event) {
        this.sendScriptFlag.emit({ isScript: true, valid: $event.value });
    }

    setSibilingField($event) {
        if ($event.key) {
            const idx = this.controls.findIndex(c => c.key === $event.key)
            if (idx > -1) {
                this.controls[idx].value = $event.value;
                this.form.get($event.key).setValue($event.value)
            }
        }
    }

    resetMetaInfo(data) {
        this.metadataInfo = data.metaData;
    }

    private countInOut() {
        // make changes to pass the actual in events from properties
        let idx = this.controls.findIndex((c) => c.key === 'inputsConfiguration');
        if (idx !== -1) {
            this.inEvents = this.controls[idx].properties.length;
        } else {
            this.inEvents = 1;
        }
        idx = this.controls.findIndex((c) => c.key === 'outputsConfiguration' ||
            c.key === 'conditionOutevent' || c.key === 'reportOutEvent');
        if (idx !== -1) {
            this.outEvents = this.controls[idx].properties.length;
        } else {
            this.outEvents = 0;
        }
        return { in: this.inEvents, out: this.outEvents };
    }

    deleteLink($event) {
        let idx = this.controls.findIndex((c) => c.key === 'outputs');
        this.controls[idx].value = (this.controls[idx].value - 1).toString();
        this.form.controls['outputs'].setValue(this.controls[idx].value);
        this.delFCLink.emit($event.index);
    }

    changeSiblingControl($event) {
        $event.iterations = $event.iterations ? $event.iterations : 1;
        if ($event.removeEventFromEditor) {
            this.form.controls['outputs'].setValue($event.iterations.toString());
        }
        let idx = this.controls.findIndex((c) => c.key === $event.controlKey ||
            c.key === 'conditionOutevent' || c.key === 'reportOutEvent');
        if (idx !== -1) {
            let tempProperties = this.controls[idx].properties[0].map(x => Object.assign({}, x));
            tempProperties.forEach(tp => {
                if (tp.isIterable) {
                    tp.properties[0].forEach(ctrl => ctrl.value = '');
                    tp.properties = [tp.properties[0]];
                } else {
                    tp.value = ""
                }
            });
            let propSize = this.controls[idx].properties.length || 1;
            if ($event.iterations > this.controls[idx].properties.length) {
                while (propSize < $event.iterations) {
                    this.controls[idx].properties.push(tempProperties);
                    propSize++;
                }
            } else {
                while (propSize > $event.iterations) {
                    this.controls[idx].properties.splice(propSize - 1, 1);
                    propSize--;
                }
            }
            if (this.controls.findIndex((c) => c.key === 'conditionOutevent') !== -1) {
                $event.formValues['outputs'] = this.form.controls['outputs'].value;
                $event.formValues['conditionOutevent'] = [];
                let tempObj = {};
                this.form.controls['conditionOutevent']['controls'].forEach(ctrl => {
                    let tempCondArray = [];
                    ctrl.controls.conditions.controls.forEach(ctrlCondition => tempCondArray.push(ctrlCondition.value));
                    tempObj['outEvent'] = ctrl.value.outEvent;
                    tempObj['conditions'] = tempCondArray;
                    $event.formValues['conditionOutevent'].push(Object.assign({}, tempObj));
                })
            } else if (this.controls.findIndex((c) => c.key === 'reportOutEvent') !== -1) {
                $event.formValues['outputs'] = this.form.controls['outputs'].value;
                $event.formValues['reportOutEvent'] = [];
                let tempObj = {};
                this.form.controls['reportOutEvent']['controls'].forEach(ctrl => {
                    let tempCondArray = [];
                    tempObj['outEvent'] = ctrl.value.outEvent;
                    tempObj['reportType'] = ctrl.value.reportType;
                    $event.formValues['reportOutEvent'].push(Object.assign({}, tempObj));
                })
            } else if ($event.formValues.outputs === 0 && $event.formValues.conditionOutevent.length === 0) {
                $event.formValues = JSON.parse(sessionStorage.getItem(this.component['id'] + '_data'));
                $event.formValues.outputs = $event.iterations.toString();
            }
            if (this.component['data']['type']['componentId'] === 'comp_15429708103189102' ||
                this.component['data']['type']['componentId'] === 'comp_15456250333401748' ||
                this.component['data']['type']['componentId'] === 'comp_17361568916223939' ||
                this.component['data']['type']['componentId'] === 'comp_15596271157114932') {
                sessionStorage.removeItem(this.component['id'] + '_controls');
                sessionStorage.setItem(this.component['id'] + '_controls', JSON.stringify(this.controls));
                sessionStorage.removeItem(this.component['id'] + '_data');
                sessionStorage.setItem(this.component['id'] + '_data', JSON.stringify($event.formValues));
            }
            const inOutEvents = this.countInOut();
            this.sendCompData.emit(inOutEvents);
        }
    }

    ngOnDestroy() {
        if (this.subscriber) { this.subscriber.unsubscribe(); }
    }
}
