import { Injectable } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ControlModel } from '../../../workflow-editor/dynamic-form/model/control.model';
import { AutoCompleteControl } from './controls/autocomplete.control';
import { CheckboxControl } from './controls/checkbox.control';
import { DateTimePickerControl } from './controls/dateTimePicker.control';
import { DropdownControl } from './controls/dropdown.control';
import { IterableControl } from './controls/iterable.control';
import { NestedIterableControl } from './controls/nestedIterable.control';
import { TextAreaboxControl } from './controls/textareabox.control';
import { TextboxControl } from './controls/textbox.control';

@Injectable({
  providedIn: 'root'
})
export class DynamicJobFormService {
  constructor(private formBuilder: UntypedFormBuilder) { }

  createGroup(properties): UntypedFormGroup {
    const group: any = {};
    properties.forEach(question => {
      if (question.isIterable) {
        group[question.key] = this.addIterableControl(question);
      } else {
        group[question.key] = question.required ? new UntypedFormControl(question.value || '', Validators.required)
          : new UntypedFormControl(question.value || '');
      }
    });
    return this.formBuilder.group(group);
  }

  addControl(control: ControlModel<any>) {
    const controlValue = { value: (control.value === false) ? control.value : (control.value ? control.value : ''), disabled: control.disabled || false };
    return control.required ? new UntypedFormControl(controlValue, Validators.required)
      : new UntypedFormControl(controlValue);
  }

  addIterableControl(control: ControlModel<any>) {
    const formArray = [];
    control.properties.forEach(propArray => {
      formArray.push(this.createGroup(propArray));
    });
    return this.formBuilder.array(formArray);
  }

  toFormGroup(controls: ControlModel<any>[]) {
    const group: any = {};
    controls.forEach(control => {
      group[control.key] = control.isIterable ? this.addIterableControl(control) :
        (control.isNestedIterable ? this.addIterableControl(control) : this.addControl(control));
    });
    return new UntypedFormGroup(group);
  }

  getControls(properties = []) {
    const controls: ControlModel<any>[] = [];
    properties.forEach(control => {
      switch (control.controlType) {
        case 'dropdown': controls.push(new DropdownControl(control));
          break;
        case 'textbox': controls.push(new TextboxControl(control));
          break;
        case 'textareabox': controls.push(new TextAreaboxControl(control));
          break;
        case 'checkbox': controls.push(new CheckboxControl(control));
          break;
        case 'dateTimePicker': controls.push(new DateTimePickerControl(control));
          break;
        case 'autocomplete': controls.push(new AutoCompleteControl(control));
          break;
        case 'iterable':
          // control.properties = this.getControls(control['properties']);
          control.properties.forEach((item, index) => {
            let generatedControls = this.getControls(item);
            if (item.controlType === 'iterable') {
              control.properties[index] = new IterableControl(generatedControls);
            } else {
              control.properties[index] = generatedControls;
            }
            control.properties[index] = this.getControls(item);
          });
          controls.push(new IterableControl(control));
          break;
        case 'nestedIterable':
          control.properties.forEach((item, index) => {
            let generatedControls = this.getControls(item);
            control.properties[index] = generatedControls;
          });
          controls.push(new NestedIterableControl(control));
          break;
        default: controls.push(control);
      }
    });

    return controls.sort((a, b) =>
      ((a.required && a.required !== b.required) ? -1 : 1) && (a.order - b.order)
    );
    // return tempControl.sort((a, b) => (a.required && a.required !== b.required) ? -1 : 1);
  }
}
