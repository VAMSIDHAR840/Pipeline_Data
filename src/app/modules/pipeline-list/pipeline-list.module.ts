import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PipelineListComponent, PipelineListFilterData } from './pipeline-list.component';
import { RouterModule, Routes } from '@angular/router';
import { MaterialModule } from '../../../app/material.module';
import { SharedModule } from '../../../app/shared/shared.module';
import { PipelineDetailsComponent } from './pipeline-details/pipeline-details.component';
import { ComponentLibraryModule } from 'component-library'
import { CapitalizeFirstPipe } from '../../shared/pipe/capitalize.pipe';

const routes: Routes = [
  {
    path: '',
    component: PipelineListComponent
  }
];

@NgModule({
  declarations: [
    PipelineListComponent,
    PipelineDetailsComponent,
    PipelineListFilterData,
    CapitalizeFirstPipe
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ComponentLibraryModule
  ],
  providers: [
    DatePipe
  ],
  exports: [RouterModule]
})
export class PipelineListModule { }
