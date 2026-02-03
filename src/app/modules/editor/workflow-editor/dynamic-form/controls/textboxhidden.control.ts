import { ControlModel } from '../model/control.model';

export class TextboxHiddenControl extends ControlModel<string> {
    controlType = 'textboxdisable';
    type: string;

    constructor(options: {} = {}) {
        super(options);
        this.type = options['type'] || '';
        this.hidden = options['hidden'] || false;
    }
}
