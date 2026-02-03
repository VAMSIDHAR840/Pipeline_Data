import { Injectable, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

@Injectable()
export class AutoCompleteControl extends ControlModel<string> implements OnInit {
    controlType = 'autocomplete';
    filteredOptions: Observable<string[]>;
    constructor(options: {} = {}) {
        super(options);
        this.type = options['type'] || '';
        this.options = options['autoOptions'];
    }
    ngOnInit() {

    }

}
