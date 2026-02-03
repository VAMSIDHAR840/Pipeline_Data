import { Component, Input, OnInit, OnChanges, Output, OnDestroy, EventEmitter  } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

import { ControlModel } from '../dynamic-form/model/control.model';
import { DynamicFormControlService } from '../dynamic-form/dynamic-form-control.service';

@Component({
  selector: 'app-advanced-dynamic-form',
  templateUrl: './advanced-dynamic-form.component.html',
  styleUrls: ['./advanced-dynamic-form.component.css'],
  providers: [DynamicFormControlService]
})
export class AdvancedDynamicFormComponent implements OnInit, OnChanges, OnDestroy {

  advForm: UntypedFormGroup;
  subscriber: any;
  originalControls: any;
  payLoad: any;
  inEvents: number;
  outEvents: number;
  metadataInfo;
  @Input() controls: ControlModel<any>[] = [];
  @Output('onSubmit') sendFormData: EventEmitter<any> = new EventEmitter<any>();
  @Output('onAdvancedSubmit') sendAdvancedFormData: EventEmitter<any> = new EventEmitter<any>();
  @Output('onFlowchartChange') sendCompData: EventEmitter<any> = new EventEmitter<any>();

  constructor(private dynamicFormService: DynamicFormControlService) { 
  }

  private onAdvSubmit() {
      return (this.advForm.valid) ? { isValid: true, data: this.advForm.value } : { isValid: false };
  }

  private countInOut() {
      // make changes to pass the actual in events from properties
      let idx = this.controls.findIndex((c) => c.key === 'inputsConfiguration');
      if (idx !== -1) {
          this.inEvents = this.controls[idx].properties.length;
      } else {
          this.inEvents = 0;
      }
      idx = this.controls.findIndex((c) => c.key === 'outputsConfiguration');
      if (idx !== -1) {
          this.outEvents = this.controls[idx].properties.length;
      } else {
          this.outEvents = 0;
      }
      return { in: this.inEvents, out: this.outEvents };
  }

  private setAdvancedFormControl(controls) {
      this.advForm = this.dynamicFormService.toFormGroup(controls);
      const idx = controls.findIndex(ctrl => ctrl.key === "inputsConfiguration");
      if( idx!== -1 && controls[idx].disabled) {
        this.advForm.get('inputsConfiguration').disable();
    }
      if (this.advForm.valid) {
          const result = this.onAdvSubmit();
          this.sendAdvancedFormData.emit(result);
      }
      this.subscriber = this.advForm.valueChanges.subscribe(data => {
        if(data.hasMultiInOut === true) {
          const result = this.onAdvSubmit();
          this.sendAdvancedFormData.emit(result);
          // this.payLoad = data;
        } else {
          this.sendAdvancedFormData.emit({isValid: true});
        }
      });
  }

  ngOnChanges(changes) {
      this.metadataInfo = '';
      this.setAdvancedFormControl(changes.controls.currentValue);
      // this.setAdvancedFormControl(changes.controls.currentValue);
      this.originalControls = JSON.stringify(changes.controls.currentValue);
  }

  ngOnInit() {
      this.setAdvancedFormControl(this.controls);
      // this.setAdvancedFormControl(this.controls);
      this.originalControls = JSON.stringify(this.controls);
  }

  identify(index, control) {
      return control['key'];
  }

  changeSiblingControl($event) {
      let idx = this.controls.findIndex((c) => c.key === $event.controlKey);
      if (idx !== -1) {
          let tempProperties = this.controls[idx].properties[0];
          this.controls[idx].properties = [];
          let count = 0;
          while (count < $event.iterations) {
              this.controls[idx].properties.push(tempProperties);
              count++;
          }
          // this.setAdvancedFormControl(this.controls);
          const inOutEvents = this.countInOut();
          this.sendCompData.emit(inOutEvents);
      }
  }

  ngOnDestroy() {
      if (this.subscriber) { this.subscriber.unsubscribe(); }
  }
}
