import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListJobBaseinfoComponent } from './list-job-baseinfo/list-job-baseinfo.component';
import { FormJobBaseinfoComponent } from './form-job-baseinfo/form-job-baseinfo.component';
import { RouterModule, Routes } from '@angular/router';
import { MaterialModule } from '../../../../material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { JobBaseInfoService } from '../../../../modules/service/job-base-info.service';
import { JobBaseinfoComponent } from './job-baseinfo.component';

const router: Routes = [
  { path: '/', redirectTo: '/list', pathMatch: 'full' },
  {
    path: '', component: JobBaseinfoComponent,
    children: [
      { path: '', component: ListJobBaseinfoComponent },
      { path: 'list', component: ListJobBaseinfoComponent },
      { path: 'add', component: FormJobBaseinfoComponent },
      { path: 'edit', component: FormJobBaseinfoComponent },
      { path: 'view', component: FormJobBaseinfoComponent },
    ]
  }
];

@NgModule({
  declarations: [JobBaseinfoComponent, ListJobBaseinfoComponent, FormJobBaseinfoComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(router),
    MaterialModule,
    SharedModule,
  ],
  providers: [
    JobBaseInfoService
  ]
})
export class JobBaseinfoModule { }
