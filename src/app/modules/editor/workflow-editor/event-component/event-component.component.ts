import { Component, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IEvent } from '../../model/event.model';

@Component({
  selector: 'app-event-component',
  templateUrl: './event-component.component.html',
  styleUrls: ['./event-component.component.css']
})
export class EventComponentComponent implements OnChanges {
  @Input('data') data: any;
  @Input('kafkaEventForm') kafkaEventForm: FormGroup;
  event: IEvent;
  loaderSpinner: boolean = false;

  constructor() { }

  ngOnChanges(changes) {
    this.kafkaEventForm.reset();
    this.kafkaEventForm.controls['displayName'].enable();
    this.kafkaEventForm.patchValue(this.data['eventInfo'])
    const fields = ['eventName', 'partitions', 'eventDuration']
    if (this.data['eventInfo'].isMapped) {
      fields.push('displayName');
    }
    fields.forEach(element => {
      this.kafkaEventForm.controls[element].disable();
    });
    this.event = this.kafkaEventForm.getRawValue();
  }

}
