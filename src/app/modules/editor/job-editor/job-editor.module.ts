import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobEditorComponent } from './job-editor.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularSplitModule } from 'angular-split';
import { MaterialModule } from '../../../material.module';
// import { CodemirrorModule } from 'ng2-codemirror';
import { CodemirrorModule } from '@ctrl/ngx-codemirror';
import { RouterModule } from '@angular/router';
import { NgDragDropModule } from 'ng-drag-drop';
import { NgExpansionPanelModule } from '../../ng-expansion-panel/ng-expansion-panel.module';
import { SharedModule } from '../../../shared/shared.module';
import { CronJobsModule } from 'ngx-cron-jobs';
import { CronEditorModule } from 'cron-editor';
import { StoreModule } from '@ngrx/store';
import { EventReducer } from '../reducers/event';
import { EffectsModule } from '@ngrx/effects';
import { EventEffects } from '../effects/event';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { NgxMatMomentModule } from '@angular-material-components/moment-adapter';
import { NgxMatDatetimePickerModule, NgxMatTimepickerModule } from '@angular-material-components/datetime-picker';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { VirtualScrollerModule } from 'ngx-virtual-scroller';
import { TaskListExpansionComponent } from './task-list-expansion/task-list-expansion.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FlowChartComponent } from './flow-chart/flow-chart.component';
import { TaskMetaFormService } from './task-meta-generator/task-meta-form.service';
import { TaskMetaGeneratorService } from './task-meta-generator/task-meta-generator.service';
import { JobPropertyComponentComponent } from './job-property-component/job-property-component.component';
import { DynamicFormComponent } from './job-property-component/dynamic-form/dynamic-form.component';
import { DynamicFormControlComponent } from './job-property-component/dynamic-form/dynamic-form-control/dynamic-form-control.component';
import { CreateJobDialogComponent } from './create-job-dialog/create-job-dialog.component';
import { PreviewDataComponent } from './job-property-component/preview-data/preview-data.component';
import { JobLogPanelComponent } from './job-log-panel/job-log-panel.component';
import { TaskLogPanelComponent } from './task-log-panel/task-log-panel.component';
import { HoverTask } from './flow-chart/job-hover-component/job-hover-component.component';
import { PreviewSchemaComponent } from './job-property-component/preview-schema/preview-schema.component';
import { JobAdvanceLogComponent } from './job-advance-log/job-advance-log.component';
import { ComponentLibraryModule } from 'component-library';
import { JobConfigurationFormComponent } from './job-property-component/job-configuration-form/job-configuration-form.component';
import { ChatInterfaceComponent } from '../../jobs/chat-interface/chat-interface.component';

@NgModule({
  declarations: [
    JobEditorComponent,
    TaskListExpansionComponent,
    FlowChartComponent,
    HoverTask,
    JobPropertyComponentComponent,
    DynamicFormComponent,
    DynamicFormControlComponent,
    CreateJobDialogComponent,
    PreviewDataComponent,
    PreviewSchemaComponent,
    JobLogPanelComponent,
    TaskLogPanelComponent,
    JobAdvanceLogComponent,
    JobConfigurationFormComponent,
    ChatInterfaceComponent
  ],
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    AngularSplitModule,
    MaterialModule,
    CodemirrorModule,
    RouterModule,
    NgDragDropModule.forRoot(),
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
    ComponentLibraryModule,
  ],
  providers:[
    TaskMetaFormService,
    TaskMetaGeneratorService,
  ]
})
export class JobEditorModule { }
