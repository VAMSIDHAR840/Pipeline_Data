import { RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './modules/editor/workflow-editor/editor.component';
import { MonitoringComponent } from './modules/monitoring/monitoring.component';
import { FailureComponent } from './modules/failure/failure.component';
import { ConfigurationComponent } from './modules/configuration/configuration.component';
import { JobEditorComponent } from './modules/editor/job-editor/job-editor.component';
import { JobMonitoringComponent } from './modules/job-monitoring/job-monitoring.component';
import { PipelineEditorGuardGuard } from './shared/authGuards/pipeline-editor-guard.guard';
import { JobEditorGuardGuard } from './shared/authGuards/job-editor-guard.guard';
import { JobTrigggerComponent } from './modules/job-triggger/job-triggger.component';
import { CreateJobDialogComponent } from './modules/editor/job-editor/create-job-dialog/create-job-dialog.component';
import { CreatePipelineComponent } from './modules/editor/workflow-editor/modal-dialog/create-pipeline/create-pipeline.component';

const routes: Routes = [
    // {
    //     path: 'home',
    //     loadChildren: () => import('../app/modules/welcome/welcome.module').then(m => m.WelcomeModule)
    // },
    {
        path: 'pipelines',
        loadChildren: () => import('../app/modules/pipeline-list/pipeline-list.module').then(m => m.PipelineListModule)
    },
    {
        path: 'jobs',
        loadChildren: () => import('../app/modules/jobs/jobs.module').then(m => m.JobsModule)
    },
    {
        path: 'monitoring',
        component: MonitoringComponent
    },
    {
        path: 'jobMonitoring',
        component: JobMonitoringComponent
    },
    {
        path: 'configuration',
        component: ConfigurationComponent
    },
    {
        path: 'failure',
        component: FailureComponent
    },
    {
        path: 'testing',
        loadChildren: () => import('../app/modules/testing/testing.module').then(m => m.TestingModule)
    },
    {
        path: 'job-trigger',
        component: JobTrigggerComponent
    },
    {
        path: 'editor',
        component: EditorComponent,
        canDeactivate: [PipelineEditorGuardGuard]
    },
    {
        path: 'editJob',
        component: CreateJobDialogComponent,
    },
    {
        path: 'createJob',
        component: CreateJobDialogComponent,
    },
    {
        path: 'createPipeline',
        component: CreatePipelineComponent,
    },
    {
        path: 'editPipeline',
        component: CreatePipelineComponent,
    },
    {
        path: 'trash',
        loadChildren: () => import('../app/modules/trash/trash.module').then(m => m.TrashModule)
    },
    {
        path: 'job-editor',
        component: JobEditorComponent,
        canDeactivate: [JobEditorGuardGuard]
    },
    // {
    //     path: 'scheduler',
    //     loadChildren: () => import('../app/modules/scheduler/scheduler.module').then(m => m.SchedulerModule)
    // },
    {
        path: 'dashboard',
        loadChildren: () => import('../app/modules/dashboard/dashboard.module').then(m => m.DashboardModule)
    },
    {
        path: 'settings',
        loadChildren: () => import('../app/modules/settings/settings.module').then(m => m.SettingsModule)
    },
    {
        path: 'cannelClusterEvents',
        loadChildren: () => import('../app/modules/cluster-event-data-channel/cluster-event-data-channel.module').then(m => m.ClusterEventDataChannelModule)
    },
    { path: '', redirectTo: 'jobs', pathMatch: 'full' },
    { path: '**', redirectTo: 'jobs', pathMatch: 'full' }
];

export const appRoutingProviders: any[] = [];

export const AppRoutes = RouterModule.forRoot(routes);
