import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularSplitModule } from 'angular-split';
import { CommonModule } from '@angular/common';
import { NgDragDropModule } from 'ng-drag-drop';
import { RouterModule } from '@angular/router';
import { CronJobsModule } from 'ngx-cron-jobs';
import { CronEditorModule } from 'cron-editor';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { EditorComponent } from './editor.component';
import { MaterialModule } from '../../../material.module';
import { NgFlowchartModule } from '../../ng-flowchart/ng-flowchart.module';
import { AddEventComponent } from './modal-dialog/add-event/add-event.component';
import { NgExpansionPanelModule } from '../../ng-expansion-panel/ng-expansion-panel.module';
import { EventPanelComponent } from './event-panel/event-panel.component';
import { SharedModule } from '../../../shared/shared.module';
import { NotifyService } from './service/notify.service';
import { EditorService } from './editor.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { DynamicFormComponent } from './dynamic-form/dynamic-form.component';
import { DynamicFormService } from './dynamic-form/dynamic-form.service';
import { IsFormValue, DynamicControlComponent } from './dynamic-form/dynamic-control/dynamic-control.component';
import { CreatePipelineComponent } from './modal-dialog/create-pipeline/create-pipeline.component';
import { EventReducer } from '../reducers/event';
import { EventEffects } from '../effects/event';
import { EventService } from '../../service/event.service';
import { PropertyComponentComponent } from './property-component/property-component.component';
import { MetaGeneratorService } from './meta-generator/meta-generator.service';
import { MetaFormService } from './meta-generator/meta-form.service';
import { NgFlowchartService } from '../../ng-flowchart/ng-flowchart.service';
import { ConfirmDialogComponent } from './modal-dialog/confirm-dialog/confirm-dialog.component';
import { WorkflowService } from '../../service/workflow.service';
import { LogPanelComponent } from './log-panel/log-panel.component';
import { AdvancedDynamicFormComponent } from './advanced-dynamic-form/advanced-dynamic-form.component';
import { EventComponentComponent } from './event-component/event-component.component';
import { EventMetadataComponent } from './event-metadata/event-metadata.component';
import { EventStatisticsComponent } from './event-statistics/event-statistics.component';
import { EventPreviewComponent } from './event-preview/event-preview.component';
import { EventPanelService } from './event-panel/event-panel.service';
import { ComponentFinderComponent } from './component-finder/component-finder.component';
import { SchemaViewerComponent } from './dynamic-form/schema-viewer/schema-viewer.component';
import { PodLogsComponent } from './pod-logs/pod-logs.component';
import { DBSyncService } from '../../service/dbsync.service';
import { VirtualScrollerModule } from 'ngx-virtual-scroller';
import { NgxMatDatetimePickerModule, NgxMatTimepickerModule } from '@angular-material-components/datetime-picker';
import { NgxMatMomentModule } from '@angular-material-components/moment-adapter';
import { CodemirrorModule } from '@ctrl/ngx-codemirror';
import { SummaryComponent } from './summary-component/summary.component';
import { PipelineOverviewComponent } from './pipeline-overview/pipeline-overview.component';
import { SchemaComponent } from './schema/schema.component';
import { SchemaService } from '../../service/schema.service';
import { AlertHistoryComponent } from './modal-dialog/alert-history/alert-history.component';
import { SchemaPropertyDialogComponent } from './modal-dialog/schema-property-dialog/schema-property-dialog.component';
import { DataprepStepListComponent } from './dynamic-form/dataprep-step-list/dataprep-step-list.component';
import { AdvanceLogPanelComponent } from './advance-log-panel/advance-log-panel.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AlertPreviewComponent } from './dynamic-form/alert-preview/alert-preview.component';
import { ClusterTopicsService } from '../../service/cluster-topics.service';
import { DraggedDataService } from './service/dragged-data.service';
import { ComponentLibraryModule } from 'component-library';
@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        BrowserAnimationsModule,
        ReactiveFormsModule,
        AngularSplitModule,
        MaterialModule,
        CodemirrorModule,
        RouterModule,
        NgDragDropModule.forRoot(),
        NgFlowchartModule,
        NgExpansionPanelModule,
        SharedModule,
        CronJobsModule,
        CronEditorModule,
        StoreModule.forFeature('events', EventReducer),
        EffectsModule.forFeature([EventEffects]),
        AngularEditorModule,
        NgxMatMomentModule,
        NgxMatTimepickerModule,
        NgxJsonViewerModule,
        VirtualScrollerModule,
        NgxMatDatetimePickerModule,
        ComponentLibraryModule
    ],
    declarations: [
        EditorComponent,
        AddEventComponent,
        EventPanelComponent,
        EventComponentComponent,
        EventMetadataComponent,
        EventStatisticsComponent,
        PodLogsComponent,
        EventPreviewComponent,
        LogPanelComponent,
        DynamicFormComponent,
        DynamicControlComponent,
        IsFormValue,
        CreatePipelineComponent,
        PropertyComponentComponent,
        ConfirmDialogComponent,
        SchemaViewerComponent,
        AdvancedDynamicFormComponent,
        ComponentFinderComponent,
        PodLogsComponent,
        SummaryComponent,
        PipelineOverviewComponent,
        SchemaComponent,
        AlertHistoryComponent,
        SchemaPropertyDialogComponent,
        DataprepStepListComponent,
        AdvanceLogPanelComponent,
        AlertPreviewComponent,
    ],
    providers: [
        NotifyService,
        EditorService,
        DynamicFormService,
        EventService,
        MetaGeneratorService,
        MetaFormService,
        NgFlowchartService,
        EventPanelService,
        WorkflowService,
        DBSyncService,
        SchemaService,
        ClusterTopicsService,
        DraggedDataService
    ],
})
export class EditorModule { }
