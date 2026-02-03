import { ControlModel } from "../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model";

export class TextboxControl extends ControlModel<string> {
    controlType = 'textbox';
    type: string;

    constructor(options: {} = {}) {
        super(options);
        this.type = options['type'] || '';
        this.hidden = options['hidden'] || false;
    }
}
