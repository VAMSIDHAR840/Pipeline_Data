import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { IEventResponse, ISyncResponse } from '../model/event.model';
import { AddEventComponent } from '../modal-dialog/add-event/add-event.component';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { IPipeline } from '../../../model/pipeline';
import { AppDialogComponent } from '../../../settings/modal-dialog/dialog';
import { MatDialog } from '@angular/material/dialog';
import { EventPanelService } from './event-panel.service';
import { EventService } from '../../../service/event.service';
import { DraggedDataService } from '../service/dragged-data.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-event-panel',
  templateUrl: './event-panel.component.html',
  styleUrls: ['./event-panel.component.css']
})
export class EventPanelComponent implements OnInit, OnChanges, OnDestroy {

  @Input() pipeline: IPipeline;
  @Output('closeComponent') closeComponentEmitter: EventEmitter<any> = new EventEmitter();
  totalEvents: any[] = [];
  eventList: Array<IEventResponse> = [];
  syncList: Array<ISyncResponse> = [];
  showLoader: boolean = false;
  logTabIndex = 0;
  dbSyncMsg: string = '';
  deleteLoader: string = '';
  flushLoader: string = '';
  dbsyncData: any;
  dragEnabled: boolean = true;
  autoConnectEvent: boolean = true;

  constructor(
    private _eventService: EventService,
    private snackBarService: SnackBarService,
    private dialog: MatDialog,
    private eventPanelService: EventPanelService,
    private draggedDataService: DraggedDataService,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
    this.getEventList();
    this.getDBSync()
  }

  ngOnChanges(changes: SimpleChanges): void { }

  ngOnDestroy(): void { }

  onSelectionChange(event) {
    this.logTabIndex = event === 'Data sync' ? 1 : 0;
  }

  getEventList() {
    this.showLoader = true;
    this._eventService.getAllEvent(this.pipeline.pipelineId).subscribe(result => {
      if (result.success) {
        this.totalEvents = result.data || [];
        sessionStorage.setItem('ui.event', JSON.stringify(this.totalEvents))
        this.processEventList();
      } else {
        this.snackBarService.open(result.message, 'Try Again!', { type: 'error' });
      }
      this.showLoader = false;
    }, error => {
      this.showLoader = false;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.event_list_service_failed`), 'Try Again!', { type: 'error' });
    });
  }

  processEventList() {
    this.totalEvents.forEach(e => {
      const componentMetaData = {
        connector: { endpoint: { in: 0, out: 0 } },
        operatorId: e.componentUIMetaData?.operatorId || null
      }
      e['type'] = 'Event';
      if (this.pipeline && e.pipelineId == this.pipeline.pipelineId) {
        componentMetaData.connector.endpoint.in = !e.isFailover ? 1 : 0;
        componentMetaData.connector.endpoint.out = e.isShared ? 1 : e.eventType === 'dbsync' ? 0 : e.maxOutput;
      }
      e['componentUIMetaData'] = componentMetaData;
    });
    const uiFlowChart = sessionStorage.getItem('ui.flowchart');
    const operators = JSON.parse(uiFlowChart).operators;
    if (operators && Object.keys(operators)) {
      for (let item of Object.keys(operators)) {
        this.totalEvents.map(e => {
          if (e.displayName === operators[item].type.displayName) {
            e.componentUIMetaData = operators[item].type.componentUIMetaData
            e.componentUIMetaData.operatorId = item;
          }
        });
      }
    }
    sessionStorage.setItem('ui.event', JSON.stringify(this.totalEvents));
    this.eventList = this.totalEvents.filter(res => res.eventType !== 'dbsync') || [];
    this.syncList = this.totalEvents.filter(res => res.eventType === 'dbsync') || [];
  }

  // adding opertor id form editor component when drag event 
  setComponentMeta(event) {
    const idx = this.totalEvents.findIndex(e => e.displayName === event.displayName);
    if (idx > -1) {
      this.totalEvents[idx].componentUIMetaData.operatorId = event.UiId;
      this.processEventList();
    }
  }

  closeComponent() {
    this.closeComponentEmitter.emit();
  }

  flushEvents() {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush_Data`
        ),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_flush_all_events_data`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush`
        ),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.sameNames.cancel`
        )
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === 'FLUSH') {
        this.eventPanelService.flushAllEvents(this.pipeline.pipelineId).subscribe(resp => {
          if (resp && resp.success) {
            this.snackBarService.open(resp.message, '', { type: 'success' });
          } else {
            this.snackBarService.open(resp.message, '', { type: 'error' });
          }
        }, error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        });
      }
    });
  }

  getDBSync() {
    this.dbSyncMsg = ''
    this.eventPanelService.getSettings().subscribe(result => {
      if (result.success && result.data.length && !result.data[0].isConnected) {
        this.dbSyncMsg = 'Data Sync is not connected!';
      } else if (!result.success) {
        this.dbSyncMsg = this.TranslatePipeService.BDBtranslateService('pipelineAllData.EventPanelComponent.data_Sync_not_found');
      } else if (result.success && result.data.length) {
        this.dbsyncData = result.data[0];
      }
    })
  }

  navigateAdmin(){
     let appRootPath = window.parent['appRootPath'] || window['appRootPath'];
     parent.window.location.href = `${appRootPath}home/#/admin/configurations/db-sync`;
  }

  addEvent(type): void {
    if (this.pipeline) {
      const data = { eventType: type, pipeline: this.pipeline }
      const dialogRef = this.dialog.open(AddEventComponent, {
        width: '480px',
        data: data,
        autoFocus: false,
        disableClose: true
      });
      dialogRef.afterClosed().subscribe(result => {
        if (result && result.eventName) {
          this.getEventList();
        }
      });
    }
  }

  deleteEvent(event) {
    this.deleteLoader = event.displayName
    if (event.isMapped) {
      event.eventName = {
        "eventName": event.eventName ,
        "isMapped": true,
        "pipelineId": this.pipeline.pipelineId
      }
      
    }
    this._eventService.deleteEvent(event.eventName).subscribe(result => {
      if (result && result.success) {
        this.snackBarService.open(result.message, '', { type: 'success' });
        this.getEventList();
      } else {
        this.snackBarService.open(result.message, '', { type: 'error' });
      }
      this.deleteLoader = '';
    }, error => {
      this.deleteLoader = '';
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.event_delete_service_failed`), 'Try Again!', { type: 'error' });
    })
  }

  flushEvent(event) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush_Data`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_flush_event_data`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.sameNames.cancel`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === 'FLUSH') {
        this.flushLoader = event.displayName
        this._eventService.flushEvent(event).subscribe(result => {
          this.flushLoader = '';
          if (result && result.success) {
            this.snackBarService.open(result.message, '', { type: event.isMapped ? 'error' : 'success' });
          } else {
            this.snackBarService.open(result.message, '', { type: 'error' });
          }
        }, error => {
          this.flushLoader = '';
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.event_flush_service_failed`), 'Try Again!', { type: 'error' });
        })
      }
    });
  }

  // create dom for event drag 
  onDragStart(event: DragEvent, eventData) {
    const placeholder = document.createElement('div');
    placeholder.style.width = '70px';
    placeholder.style.height = '70px';
    placeholder.style.background = '#00000035';
    placeholder.classList.add('border', 'rounded', 'position-relative');

    const textElement = document.createElement('div');
    textElement.innerText = eventData.displayName;
    textElement.style.height = '20px';
    textElement.classList.add('overflow-text', 'font-size-10', 'p-1', 'text-center');
    placeholder.appendChild(textElement);

    if (!eventData?.isFailover) {
      const leftNode = document.createElement('div');
      leftNode.classList.add('dot-left');
      placeholder.appendChild(leftNode);
    }
    if (eventData.eventType != "dbsync") {
      const rightNode = document.createElement('div');
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }

    const img = document.createElement('img');
    const path = 'assets/images/component-icons/'
    if (eventData.eventType == "dbsync") {
      img.src = path + (eventData?.dbSyncMetadata?.driver ?
        eventData?.dbSyncMetadata?.driver :
        (eventData?.dbSyncMetadata?.connectionId === this.dbsyncData?.connectionId) ?
          this.dbsyncData?.driver : 'dbsync') + (eventData?.isFailover ? '_failover' : '') + '.svg'
    } else {
      img.src = path + (eventData.isMapped ? 'shared_kafka' : 'kafka') + (eventData.isFailover ? '_failover.svg' : '.svg');
    }
    img.style.width = '100%';
    img.style.height = 'Calc(100% - 26px)';
    placeholder.appendChild(img);

    event.dataTransfer?.setDragImage(placeholder, 35, 35);
    document.body.appendChild(placeholder);

    if (this.autoConnectEvent) {
      this.draggedDataService.setDraggedData(eventData);
    } else {
      this.draggedDataService.setDraggedData(null);
    }
  }

  onDragEnd(event: DragEvent, eventData) {
    const placeholder = document.querySelector('.drag-placeholder');
    if (placeholder) {
      placeholder.remove();
    }
  }
}