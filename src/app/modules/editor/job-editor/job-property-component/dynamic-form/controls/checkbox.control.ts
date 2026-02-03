import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

export class CheckboxControl extends ControlModel<string> {
  controlType = 'checkbox';

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
