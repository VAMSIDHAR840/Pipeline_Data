import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

export class NestedIterableControl extends ControlModel<string> {
    controlType = 'nestedIterable';

    constructor(options: {} = {}) {
        super(options);
    }
}