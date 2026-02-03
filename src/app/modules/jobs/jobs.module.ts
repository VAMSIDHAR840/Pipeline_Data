import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { jobListFilterData, JobsComponent } from './jobs.component';
import { MaterialModule } from '../../material.module';
import { JobBaseInfoService } from '../service/job-base-info.service';
import { JobsService } from '../service/jobs.service';
import { SharedModule } from '../../shared/shared.module';
import { JobDetailsComponent } from './job-details/job-details.component';
import { EtcUTCDatePipe } from '../../shared/pipe/etcUtc-date.pipe';
import { ComponentLibraryModule } from 'component-library'

const routes: Routes = [
  {
    path: '',
    component: JobsComponent,
    children: []
  },
];

@NgModule({
  declarations: [
    JobsComponent,
    JobDetailsComponent,
    jobListFilterData
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ComponentLibraryModule
  ],
  providers: [
    JobBaseInfoService,
    JobsService,
    EtcUTCDatePipe,
    DatePipe
  ],
  exports: [RouterModule]
})
export class JobsModule { }
