import { Injectable } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';

import { ControlModel } from './model/control.model';

@Injectable()
export class DynamicFormControlService {
    constructor(private formBuilder: UntypedFormBuilder) { }

    createGroup(properties): UntypedFormGroup {
        const group: any = {};
        properties.forEach(question => {
            if (question.isIterable) {
                group[question.key] = this.addIterableControl(question);
            } else {
                group[question.key] = question.required ? new UntypedFormControl((typeof question.value === 'number' || question.value) ? question.value : '', Validators.required)
                    : new UntypedFormControl((typeof question.value === 'number' || question.value) ? question.value : '');
            }
        });
        return this.formBuilder.group(group);
    }

    addControl(control: ControlModel<any>) {
        const controlValue = { value: (control.value === false) ? control.value : ((typeof control.value === 'number' || control.value) ? control.value : ''), disabled: control.disabled || false };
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
        controls.forEach((control) => {
            group[control.key] = control.isIterable ? this.addIterableControl(control) :
                (control.isNestedIterable ? this.addIterableControl(control) : this.addControl(control));
        });
        return new UntypedFormGroup(group);
    }
}
