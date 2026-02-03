import { Injectable, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ControlModel } from '../model/control.model';

@Injectable()
export class DateTimePickerControl extends ControlModel<string> implements OnInit {
    controlType = 'dateTimePicker';
    filteredOptions: Observable<string[]>;
    constructor(options: {} = {}) {
        super(options);
    }
    ngOnInit() {

    }

}