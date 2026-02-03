import { Injectable } from '@angular/core';

import { ControlModel } from './model/control.model';
import { DropdownControl } from './controls/dropdown.control';
import { TextboxControl } from './controls/textbox.control';
import { TextAreaboxControl } from './controls/textareabox.control';
import { CheckboxControl } from './controls/checkbox.control';
import { IterableControl } from './controls/iterable.control';
import { AutoCompleteControl } from './controls/autocomplete.control';
import { NestedIterableControl } from './controls/nestedIterable.control';
import { DateTimePickerControl } from './controls/dateTimePicker.control';
import { TextboxHiddenControl } from './controls/textboxhidden.control';

@Injectable()
export class DynamicFormService {
    // readonly dataFromDb: Array<any> = ES_WRITER_DATA;

    getControls(properties = []) {
        const controls: ControlModel<any>[] = [];
        properties.forEach(control => {
            switch (control.controlType) {
                case 'dropdown': controls.push(new DropdownControl(control));
                    break;
                case 'textbox': controls.push(new TextboxControl(control));
                    break;
                case 'textboxdisable': controls.push(new TextboxHiddenControl(control));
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
