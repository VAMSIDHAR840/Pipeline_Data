import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { SettingsComponent } from './settings.component';
import { MaterialModule } from '../../material.module';
import { SharedModule } from '../../shared/shared.module';
import { ConfigurationService } from '../service/configuration.service';
import { DataPrepConfigurationService } from '../service/dataprepconfiguration.service';
import { LoggerComponent } from './configuration/logger/logger.component';
import { LoggerService } from '../service/logger.service';
import { ComponentConfigurationComponent } from './configuration/component-configuration/component-configuration.component';
import { DefaultComponentConfService } from '../service/default-component-conf.service';
import { PodStatusComponent } from './configuration/pod-status/pod-status.component';
import { PodService } from '../service/pod-details.service';
import { DbsyncComponent } from './configuration/dbsync/dbsync.component';
import { DBSyncService } from '../service/dbsync.service';
import { BgColor } from '../../shared/pipe/progress-bar.pipe';
import { PodLogsComponent } from './configuration/pod-status/pod-logs/pod-logs.component';
import { CreateEditDbsyncComponent } from './configuration/dbsync/create-edit-dbsync/create-edit-dbsync.component';
import { ComponentLibraryModule } from 'component-library';

const settingRoutes: Routes = [
  { path: '', redirectTo: 'config/logger', pathMatch: 'full' },
  {
    path: '', component: SettingsComponent,
    children: [
      {
        path: 'config/logger', component: LoggerComponent
      },
      {
        path: 'config/compConf', component: ComponentConfigurationComponent
      },
      {
        path: 'config/podStatus', component: PodStatusComponent
      },
      {
        path: 'config/dbSync', component: DbsyncComponent
      },
      {
        path: 'config/jobBaseInfo',
        loadChildren: () => import('./configuration/job-baseinfo/job-baseinfo.module').then(m => m.JobBaseinfoModule)
      },
      {
        path: 'config/list-component',
        loadChildren: () => import('./configuration/list-components/list-components.module').then(m => m.ListComponentsModule)
      },
    ]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(settingRoutes),
    MaterialModule,
    SharedModule,
    ComponentLibraryModule
  ],
  declarations: [
    SettingsComponent,
    LoggerComponent,
    ComponentConfigurationComponent,
    PodStatusComponent,
    DbsyncComponent,
    PodLogsComponent,
    CreateEditDbsyncComponent,
  ],
  exports: [],
  providers: [
    DataPrepConfigurationService,
    ConfigurationService,
    LoggerService,
    DefaultComponentConfService,
    PodService,
    DBSyncService,
    DatePipe,
    BgColor
  ]
})

export class SettingsModule { }
