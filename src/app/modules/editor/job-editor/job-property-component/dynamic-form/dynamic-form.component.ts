import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ControlModel } from '../../../workflow-editor/dynamic-form/model/control.model';
import { DynamicJobFormService } from './dynamic-job-form.service';
import { EditorService } from '../../../workflow-editor/editor.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';

@Component({
  selector: 'app-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.css']
})
export class DynamicFormComponent implements OnInit {
  form: UntypedFormGroup;
  subscriber: any;
  originalControls: any;
  payLoad: any;
  inEvents: number;
  outEvents: number;
  metadataInfo;
  tempArray: ControlModel<any>[];
  tempArrayRuleType: any = [];
  tempArrayType: any = [];
  tempArrayOpration: any = [];
  tempArraySecond: ControlModel<any>[];
  tempArrayThird: ControlModel<any>[];
  tempArrayFourth: ControlModel<any>[];
  @Input() controls: ControlModel<any>[] = [];
  @Input() component: ControlModel<any>[] = [];
  @Input() jobId: ControlModel<any>[] = [];
  @Output('onSubmit') sendFormData: EventEmitter<any> = new EventEmitter<any>();
  @Output('checkScript') sendScriptFlag: EventEmitter<any> = new EventEmitter<any>();
  @Output('onInOutSubmit') sendCompData: EventEmitter<any> = new EventEmitter<any>();
  @Output('onFlowChartInputChange') sendInputCompData: EventEmitter<any> = new EventEmitter<any>();
  @Output('deleteLink') delFCLink: EventEmitter<any> = new EventEmitter<any>();

  constructor(private dynamicFormService: DynamicJobFormService,
    private changeDetectorRef: ChangeDetectorRef,
    private editorService: EditorService,
    private snackbarService: SnackBarService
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

  ngOnChanges(changes) {
    this.metadataInfo = '';
    this.setFormControl(changes.controls.currentValue);
    this.originalControls = JSON.stringify(changes.controls.currentValue);
  }


  ngOnInit() {
    this.setFormControl(this.controls);
    this.originalControls = JSON.stringify(this.controls);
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
    // this.sendInputCompData.emit({
    //   in: 1,
    //   out: 1
    // });
  }

  private addBlobeControl($event) {
    let count = this.controls.findIndex((c) => c.key === $event.key);
    this.setFormValue($event, count);
    // this.sendInputCompData.emit({
    //   in: 1,
    //   out: 1
    // });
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
      this.form.controls[$event.key].setValue([$event.options[0]]);
      this.controls[this.controls.findIndex(ctrl => ctrl.key === $event.key)].value = $event.options[0];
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
    let queryTypes = ['read_optimized','snapshot','incremental']
    let writeQueryType = ['hudiQueryType']
        if(queryTypes.includes(tempDriverControl.value) || writeQueryType.includes(tempDriverControl.key)){
            this.controls.forEach((data,index)=> {
                if(data.key === 'timeTravelInstant'){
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
    if (this.tempArray && this.tempArray.length > 0) {
      let controls = this.controls;
      this.tempArray.forEach(ta => {
        const idx = controls.findIndex(c => c.key === ta.key)
        // if (idx > -1 && this.tempArray[0].key !== "hudiQueryType") {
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
            const controlsArray = this.dynamicFormService.getControls(controlSet);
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
    if (tempControl && tempControl['data'] && tempControl['isTempControl']) {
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
    this.tempArray = $event.controls;
  }

  private addFormulaTypeControl($event) {
    if (this.tempArrayRuleType && this.tempArrayRuleType.length > 0) {
      const taindex = this.tempArrayRuleType.findIndex(ta => ta.mainIdx === $event.mainIdx);
      if (taindex !== -1) {
        let controls = this.controls[0].properties[$event.mainIdx];
        const formControl = this.form.get('formula')['controls'][$event.mainIdx]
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
      const formControl = this.form.get('formula')['controls'][$event.mainIdx]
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
      if (this.form.get('formula')['controls'][$event.mainIdx].get($event.key)) {
        this.form.get('formula')['controls'][$event.mainIdx].removeControl(c.key);
      }
    });
    $event.controls.forEach(ctrl => {
      this.form.get('formula')['controls'][$event.mainIdx].addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
      count++;
      this.controls[0].properties[$event.mainIdx].splice(count, 0, ctrl);
    });
  }

  private addTypeControl($event) {
    if (this.tempArrayType && this.tempArrayType.length > 0) {
      const taindex = this.tempArrayType.findIndex(ta => ta.mainIdx === $event.mainIdx);
      if (taindex !== -1) {
        let controls = this.controls[0].properties[$event.mainIdx];
        const formControl = this.form.get('formula')['controls'][$event.mainIdx]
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
          this.form.get('formula')['controls'][$event.mainIdx].removeControl(c.key);
        }
      });
    }
    $event.controls.forEach(c => {
      if (this.form.get('formula')['controls'][$event.mainIdx].get($event.key)) {
        this.form.get('formula')['controls'][$event.mainIdx].removeControl(c.key);
      }
    });
    $event.controls.forEach(ctrl => {
      this.form.get('formula')['controls'][$event.mainIdx].addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
      count++;
      this.controls[0].properties[$event.mainIdx].splice(count, 0, ctrl);
    });
  }

  private addDynamicIterableControl($event) {
    const index = this.controls.findIndex(ctrl => ctrl.controlType === 'iterable');
    if (this.tempArrayOpration && this.tempArrayOpration.length > 0) {
      const taindex = this.tempArrayOpration.findIndex(ta => ta.mainIdx === $event.mainIdx);
      if (taindex !== -1) {
        let controls = this.controls[index].properties[$event.mainIdx];
        const formControl = this.form.get($event.controlName)['controls'][$event.mainIdx]
        this.tempArrayOpration[taindex].controls.forEach(ta => {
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
        this.tempArrayOpration[taindex]['controls'] = $event.controls;
      } else {
        this.tempArrayOpration.push({
          mainIdx: $event.mainIdx,
          controls: $event.controls
        });
      }
    } else {
      this.tempArrayOpration.push({
        mainIdx: $event.mainIdx,
        controls: $event.controls
      });
    }
    let count = this.controls[index].properties[$event.mainIdx].findIndex((c) => c.key === $event.key);
    const tempIndex = this.controls[index].properties[$event.mainIdx].findIndex((temp) => {
      if (temp.hasOwnProperty('isTempControl') && temp['isTempControl']) {
        return true;
      }
    });
    const tempControl = this.controls[index].properties[$event.mainIdx][tempIndex];
    if (tempControl && tempControl['data'] && tempControl['isTempControl']) {
      const formControl = this.form.get($event.controlName)['controls'][$event.mainIdx]
      const controls = this.controls[index].properties[$event.mainIdx]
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
      this.controls[index].properties[$event.mainIdx] = controls
    }
    $event.controls.forEach(c => {
      if (this.form.get($event.controlName)['controls'][$event.mainIdx].get($event.key)) {
        this.form.get($event.controlName)['controls'][$event.mainIdx].removeControl(c.key);
      }
    });
    $event.controls.forEach(ctrl => {
      this.form.get($event.controlName)['controls'][$event.mainIdx].addControl(ctrl.key, this.dynamicFormService.addControl(ctrl));
      count++;
      this.controls[index].properties[$event.mainIdx].splice(count, 0, ctrl);
    });

  }

  private setFormValue($event, count) {
    $event.controls.forEach(ctrl => {
      if (ctrl.isIterable) {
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
      case 'add-formulaType-control': this.addFormulaTypeControl($event);
        break;
      case 'add-dynamic-iterable-control': this.addDynamicIterableControl($event);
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
      case 'sandbox-reader-file': this.setSandboxReaderFile($event);
        break;
      case 'set-dbname': this.setDatabaseName($event);
                break;
    }
  }

  setSandboxReaderFile($event) {
    if ($event.value && $event.key) {
      const idx = this.controls.findIndex(c => c.key === $event.key)
      if (idx > -1) {
        this.controls[idx].value = $event.value.file;
        this.form.get($event.key).setValue($event.value.file)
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
      let propSize = this.controls[idx].properties.length;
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
      const inOutEvents = this.countInOut();
      this.sendCompData.emit(inOutEvents);
    }
  }

  ngOnDestroy() {
    if (this.subscriber) { this.subscriber.unsubscribe(); }
  }
}
