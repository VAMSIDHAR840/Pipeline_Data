import { ControlModel } from '../model/control.model';

export class IterableControl extends ControlModel<string> {
    controlType = 'iterable';

    constructor(options: {} = {}) {
        super(options);
    }
}
