import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard.component';
import { MaterialModule } from '../../material.module';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PipelineOverviewComponent } from './pipeline-overview/pipeline-overview.component';
import { JobOverviewComponent } from './job-overview/job-overview.component';
import { RouterModule, Routes } from '@angular/router';
import { ComponentLibraryModule} from 'component-library'

const routes: Routes = [
  { path: '', redirectTo: 'job', pathMatch: 'full' },
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: 'job', component: JobOverviewComponent },
      { path: 'pipeline', component: PipelineOverviewComponent },
      { path: '', redirectTo: 'job', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  declarations: [
    DashboardComponent,
    PipelineOverviewComponent,
    JobOverviewComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    FormsModule,
    MaterialModule,
    SharedModule,
    ComponentLibraryModule,
    
  ],
  exports: [RouterModule]
})
export class DashboardModule { }