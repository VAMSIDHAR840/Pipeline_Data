import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { EventService } from '../../../../service/event.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { map, startWith } from 'rxjs/operators';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ClusterTopicsService } from '../../../../../modules/service/cluster-topics.service';
import { EventPanelService } from '../../event-panel/event-panel.service';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
// import { NgFlowchartService } from '../../../../../modules/ng-flowchart/ng-flowchart.service';

@Component({
  selector: 'app-add-event',
  templateUrl: './add-event.component.html',
  styleUrls: ['./add-event.component.css']
})
export class AddEventComponent implements OnInit {

  loader: boolean = false;
  syncLoader: boolean = false;
  loadEvents: boolean = false;
  mappedEvent: boolean = false;
  disableFailure: boolean = false;
  eventAlertMsg: string = '';
  kafkaForm: FormGroup;
  syncForm: FormGroup;
  totalEvents = []
  pipelineEvents = []
  connections: Array<any> = [];
  eventNames: Observable<any[]>;

  constructor(private fb: FormBuilder,
    private _eventService: EventService,
    private _syncEventService: EventPanelService,
    private clusterTopicService: ClusterTopicsService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService,
    // private ngFlowService: NgFlowchartService,
    public dialogRef: MatDialogRef<AddEventComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }

  // form for kafka event 
  createKafkaEventForm() {
    this.kafkaForm = this.fb.group({
      displayName: ['', Validators.required],
      pipelineId: [this.data.pipeline.pipelineId, Validators.required],
      partitions: [3, [Validators.required, Validators.min(1), Validators.max(100)]],
      maxOutput: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      isFailover: [false],
      eventDuration: [''],
      eventName: [''],
      isShared: [false],
      isMapped: [false],
      spaceKey:sessionStorage.getItem('bvz_spacekey')
    });
  }
  // form for sync event 
  createSyncEventForm() {
    this.syncForm = this.fb.group({
      spaceKey : sessionStorage.getItem('bvz_spacekey'),
      displayName: ['', Validators.required],
      pipelineId: [this.data.pipeline.pipelineId, Validators.required],
      eventType: ['dbsync'],
      isShared: [false],
      isFailover: [false],
      dbSyncMetadata: this.fb.group({
        connectionId: ['', Validators.required],
        tableName: [''],
        databaseName: ['']
      })
    });
  }

  ngOnInit(): void {
    if (this.data.eventType === 'kafkaEvent') {
      this.createKafkaEventForm();
      this.eventNames = this.kafkaForm.get('eventName')!.valueChanges.pipe(
        startWith(''),
        map(value => this._filterGroup(value || '')),
      );
    } else if (this.data.eventType === 'syncEvent') {
      this.createSyncEventForm();
      this.getSyncSettings();
    }
    this.getEventList();
    if (this.data?.failureEvent) {
      this.disableFailure = true;
      this.eventAlertMsg = 'Alert: Failure event already exists. Creating a new Kafka event.';
    } else if (this.data?.outEvent) {
      this.disableFailure = true;
      this.eventAlertMsg = 'Alert: Out event already exists. Creating a new Failure Event.';
      if (this.data.eventType === 'kafkaEvent') {
        this.kafkaForm.controls.isFailover.setValue(true);
      } else {
        this.syncForm.controls.isFailover.setValue(true);
      }
    }
  }

  // get sync event settings
  getSyncSettings() {
    this.syncLoader = true;
    this._syncEventService.getSettings().subscribe(resp => {
      if (resp.success && resp.data.length > 0) {
        // this.ngFlowService.setDbsyncSettings(resp.data);
        this.connections = resp.data.filter(r => r.isConnected) || [];
        if (this.connections.length) {
          this.syncForm.get('dbSyncMetadata.connectionId').patchValue(this.connections[0]['connectionId']);
        }
      }
      this.syncLoader = false;
    }, error => {
      this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
        type: 'error'
      });
    })
  }

  getDriverImageName(id, type) {
    const connection = this.connections.find(c => c.connectionId === id);
    if (type === 'img' && connection && connection.driver) {
      if (connection.driver === 'mysql') return "MySQL";
      else if (connection.driver === 'mssql') return "MSSQL";
      else if (connection.driver === 'oracle') return "Oracle";
      else if (connection.driver === 'postgresql') return "Postgres";
      else if (connection.driver === "clickhouse") return "CLICKHOUSE";
      else if (connection.driver === 'mongodb') return 'Mongodb';
      else {
        return connection.driver;
      }
    } else if (type === 'name' && connection) {
      return connection.connectionName
    }
  }

  // getting all events
  getEventList() {
    this.loader = true;
    this._eventService.getAllEvent(this.data.pipeline.pipelineId).subscribe(result => {
      if (result.success) {
        this.totalEvents = result.data || [];
        sessionStorage.setItem('ui.event', JSON.stringify(this.totalEvents))
        const pipelineName = this.data.pipeline.pipelineDefinition.name.replace(/ /g, '_');
        const eventTypeName = this.data.eventType === 'kafkaEvent' ? '_event_' : '_sync_';
        const displayName = pipelineName + eventTypeName;
        this.setDisplayName(displayName);
      } else {
        this.snackBarService.open(result.message, 'Try Again!', { type: 'error' });
      }
      this.loader = false;
    }, error => {
      this.loader = false;
      this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.event_list_service_failed`) , 'Try Again!', { type: 'error' });
    });
  }

  // setting display name
  setDisplayName(displayName) {
    let eventName;
    let maxEventIndex = 0;
    for (const event of this.totalEvents) {
      if (event.displayName.toLowerCase().includes(displayName.toLowerCase())) {
        const nameParts = event.displayName.toLowerCase().split(displayName.toLowerCase());
        const eventIndex = parseInt(nameParts[1]);
        maxEventIndex = eventIndex ? Math.max(maxEventIndex, eventIndex) : maxEventIndex;
      }
    }
    for (let ind = 1; ind <= maxEventIndex + 1; ind++) {
      eventName = displayName + ind;
      if (this.checkEventNameDuplication(eventName, this.totalEvents)) {
        break;
      }
    }
    if (this.data.eventType === 'kafkaEvent') {
      this.kafkaForm.controls.displayName.patchValue(eventName);
    } else {
      this.syncForm.controls.displayName.patchValue(eventName);
    }
  }

  checkEventNameDuplication(name, data) {
    return !data.some(d => d.displayName.toLowerCase() === name.toLowerCase());
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  // mapping kafka event to control event name 
  onMappedChange(event) {
    if (event.checked) {
      this.kafkaForm.controls.eventName.addValidators(Validators.required);
      this.loadEvents = true;
      this.clusterTopicService.getTopicsOnCluster(sessionStorage["bvz_spacekey"]).subscribe(result => {
        if (result.success && result.data && result.data.length) {
          this.pipelineEvents = result.data || [];
        } else {
          this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.events_not_found`) , 'Try Again!', { type: 'error' });
        }
        this.loadEvents = false;
      })
      this.kafkaForm.controls.eventDuration.disable();
      this.kafkaForm.controls.partitions.disable();
    } else {
      this.kafkaForm.controls.eventDuration.enable();
      this.kafkaForm.controls.partitions.enable();
      this.kafkaForm.controls.eventName.removeValidators(Validators.required);
      this.kafkaForm.controls.eventName.updateValueAndValidity();
    }
  }

  private _filterGroup(value: string): any[] {
    if (value) {
      return this.pipelineEvents
        .map(group => ({ pipelineName: group.pipelineName, events: this._filter(group.events, value) }))
        .filter(group => group.events.length > 0);
    }
    return this.pipelineEvents;
  }

  _filter(opt: any[], value: string): string[] {
    const filterValue = value.toLowerCase();
    return opt.filter(item => item.eventName.toLowerCase().includes(filterValue));
  };

  // setting mapped event details 
  onSelectEventName(value) {
    if (value) {
      this.mappedEvent = false;
      this._eventService.getMappingData(value).subscribe(data => {
        if (data.success) {
          this.mappedEvent = true;
          this.kafkaForm.controls.partitions.patchValue(data.data.partitions);
          this.kafkaForm.controls.eventDuration.patchValue(data.data.eventDuration);
        }
        else {
          this.snackBarService.open(data.message, 'Try Again!', { type: 'error' });
        }
      })
    }
  }

  // create event 
  addEvent() {
    const event = this.data.eventType === 'kafkaEvent' ? this.kafkaForm.getRawValue() : this.syncForm.getRawValue();
    if (!this.disableButton) {
      this._eventService.createEvent(event).subscribe(result => {
        if (result.success) {
          this.dialogRef.close(result.data);
        } else {
          this.snackBarService.open(result.message, 'Try Again!', { type: 'error' });
        }
      }, err => {
        this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.create_event_Failed`), 'Try Again!', { type: 'error' });
      })
    }
  }

  // create buttion validation
  get disableButton() {
    const form = this.data.eventType === 'kafkaEvent' ? this.kafkaForm : this.syncForm;
    if (!form.valid) {
      return true;
    } else if (this.data.eventType === 'kafkaEvent' && form.value.isMapped && !this.mappedEvent) {
      return true;
    } else {
      return false;
    }
  }
}