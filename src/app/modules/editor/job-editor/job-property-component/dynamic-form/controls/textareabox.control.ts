import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

export class TextAreaboxControl extends ControlModel<string> {
    controlType = 'textareabox';
    type: string;
    rows: string;
    
    constructor(options: {} = {}) {
        super(options);
        this.type = options['type'] || '';
        this.rows = options['rows'] || '';
    }
}
