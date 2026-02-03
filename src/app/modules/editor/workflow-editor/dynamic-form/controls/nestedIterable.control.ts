import { ControlModel } from '../model/control.model';

export class NestedIterableControl extends ControlModel<string> {
    controlType = 'nestedIterable';

    constructor(options: {} = {}) {
        super(options);
    }
}