import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

export class IterableControl extends ControlModel<string> {
    controlType = 'iterable';

    constructor(options: {} = {}) {
        super(options);
    }
}
