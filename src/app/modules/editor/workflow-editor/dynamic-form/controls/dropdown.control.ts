import { ControlModel } from '../model/control.model';

export class DropdownControl extends ControlModel<string> {
  controlType = 'dropdown';
  options: {key: string, value: string, note?:string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
