import { NgModule } from '@angular/core';
import { ScriptService } from './script/script.service';
import { CommonModule, DatePipe, TitleCasePipe } from '@angular/common';
import { Base64Service } from './service/base64.service';
import { NumbersOnlyDirective } from './directives/number.directive';
import { UtcDatePipe } from './pipe/utc-date.pipe';
import { EtcUTCDatePipe } from './pipe/etcUtc-date.pipe';
import { MaterialModule } from '../material.module';
import { RouterModule } from '@angular/router';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { TooltipDirective } from '../../assets/lib/tooltip/tooltip.directive';
import { DomChangeDirective } from './directives/dom-change.directive';
import { GetComponentPipe } from './pipe/get-component.pipe';
import { IsFormValuePipe } from './pipe/is-form-value.pipe';
import { LogFilterPipe } from './pipe/log-filter.pipe';
import { NameInitialComponent } from './components/name-initial/name-initial.component';
import { GetUserPipe } from './pipe/get-user.pipe';
import { MonitoringComponent } from '../modules/monitoring/monitoring.component';
import { BarChartComponent } from '../modules/charting/bar-chart/bar-chart.component';
import { TimelineChartComponent } from '../modules/charting/timeline-chart/timeline-chart.component';
import { StackChartComponent } from '../modules/charting/stack-chart/stack-chart.component';
import { LineChartComponent } from '../modules/charting/line-chart/line-chart.component';
import { PieChartComponent } from '../modules/charting/pie-chart/pie-chart.component';
import { FailureComponent } from '../modules/failure/failure.component';
import { ConfigurationComponent } from '../modules/configuration/configuration.component';
import { ConfigurationFormComponent } from '../modules/editor/workflow-editor/configuration-form/configuration-form.component';
import { CreatePopupComponent } from './create-popup/create-popup.component';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { VcsPushPullComponent } from './components/vcs-push-pull/vcs-push-pull.component';
import { NextTriggerTimePipe } from './pipe/nextTriggerTime.pipe';
import { PushPullDialogComponent } from './components/push-pull-dialog/push-pull-dialog.component';
import { ShareJobPipelineComponent } from './components/share-job-pipeline/share-job-pipeline.component';
import { DownloadTableComponent } from './dialogs/download-table/download-table.component';
import { BgColor } from './pipe/progress-bar.pipe';
import { CommonListTableComponent } from './components/common-list-table/common-list-table.component';
import { TableValuePipe } from './pipe/table-value.pipe';
import { ClusterEventDetailsComponent } from './components/common-list-table/cluster-event-details/cluster-event-details.component';
import { DrawerWrapper } from './dialogs/drawer-wrapper/drawer-wrapper.component';
import { JobMonitoringComponent } from '../modules/job-monitoring/job-monitoring.component';
import { NumberDecimalPipe } from './pipe/number-decimal.pipe';
import { PipelineMonitorCompExpandComponent } from '../modules/monitoring/pipeline-monitor-comp-expand/pipeline-monitor-comp-expand.component';
import { InstanceLogsComponent } from './components/instance-logs/instance-logs.component';
import { PodLogsListComponent } from '../modules/pod-logs-list/pod-logs-list.component';
import { PodLogListComponent } from './components/pod-log-list/pod-log-list.component';
import { KafkaTopicMessagesComponent } from './components/common-list-table/kafka-topic-messages/kafka-topic-messages.component';
import { CodemirrorModule } from '@ctrl/ngx-codemirror';
import { DonutChartComponent } from './d3Charts/donut-chart/donut-chart.component';
import { D3AreaChartComponent } from './d3Charts/d3-area-chart/d3-area-chart.component';
import { ExpantionPanelListComponent } from './components/expantion-panel-list/expantion-panel-list.component';
import { CustomLoaderComponent } from './components/custom-loader/custom-loader.component';
import { D3TreeChartComponent } from './d3Charts/d3-tree-chart/d3-tree-chart.component';
import { RelativeTimePipe } from './pipe/relative-time.pipe';
import { CustomProgressComponent } from './d3Charts/custom-progress/custom-progress.component';
import { TranslatePipePipe } from './pipe/translate-pipe.pipe';
import { ComponentLibraryModule } from 'component-library';
import { CustomSpinnerComponent } from './components/custom-spinner/custom-spinner.component';
@NgModule({
    imports: [
        CommonModule,
        MaterialModule,
        NgxSliderModule,
        RouterModule,
        CodemirrorModule,
        ComponentLibraryModule
    ],
    declarations: [
        DrawerWrapper,
        CreatePopupComponent,
        NumbersOnlyDirective,
        DomChangeDirective,
        TooltipDirective,
        UtcDatePipe,
        EtcUTCDatePipe,
        SearchBarComponent,
        GetComponentPipe,
        IsFormValuePipe,
        LogFilterPipe,
        NameInitialComponent,
        GetUserPipe,
        MonitoringComponent,
        JobMonitoringComponent,
        PodLogsListComponent,
        BgColor,
        BarChartComponent,
        TimelineChartComponent,
        StackChartComponent,
        LineChartComponent,
        PieChartComponent,
        FailureComponent,
        ConfigurationComponent,
        ConfigurationFormComponent,
        VcsPushPullComponent,
        NextTriggerTimePipe,
        PushPullDialogComponent,
        ShareJobPipelineComponent,
        DownloadTableComponent,
        CommonListTableComponent,
        TableValuePipe,
        ClusterEventDetailsComponent,
        NumberDecimalPipe,
        PipelineMonitorCompExpandComponent,
        InstanceLogsComponent,
        PodLogListComponent,
        KafkaTopicMessagesComponent,
        DonutChartComponent,
        D3AreaChartComponent,
        ExpantionPanelListComponent,
        CustomLoaderComponent,
        D3TreeChartComponent,
        RelativeTimePipe,
        CustomProgressComponent,
        TranslatePipePipe,
        CustomSpinnerComponent
    ],
    providers: [
        ScriptService,
        Base64Service,
        EtcUTCDatePipe,
        TitleCasePipe,
        NumberDecimalPipe,
        DatePipe,
        TableValuePipe
    ],
    exports: [
        CustomSpinnerComponent,
        DrawerWrapper,
        TranslatePipePipe,
        CreatePopupComponent,
        NumbersOnlyDirective,
        DomChangeDirective,
        TooltipDirective,
        UtcDatePipe,
        EtcUTCDatePipe,
        SearchBarComponent,
        RouterModule,
        LogFilterPipe,
        GetComponentPipe,
        IsFormValuePipe,
        NameInitialComponent,
        GetUserPipe,
        BgColor,
        MonitoringComponent,
        JobMonitoringComponent,
        PodLogsListComponent,
        BarChartComponent,
        TimelineChartComponent,
        StackChartComponent,
        LineChartComponent,
        PieChartComponent,
        FailureComponent,
        ConfigurationComponent,
        ConfigurationFormComponent,
        VcsPushPullComponent,
        NextTriggerTimePipe,
        BgColor,
        PushPullDialogComponent,
        ShareJobPipelineComponent,
        CommonListTableComponent,
        PodLogListComponent,
        DonutChartComponent,
        D3AreaChartComponent,
        ExpantionPanelListComponent,
        CustomLoaderComponent,
        D3TreeChartComponent,
        RelativeTimePipe,
        CustomProgressComponent,
        KafkaTopicMessagesComponent,
        ClusterEventDetailsComponent
    ]
})
export class SharedModule { }
