import { ControlModel } from '../../../../../../modules/editor/workflow-editor/dynamic-form/model/control.model';

export class DropdownControl extends ControlModel<string> {
  controlType = 'dropdown';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
