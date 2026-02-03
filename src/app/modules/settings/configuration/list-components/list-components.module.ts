import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MaterialModule } from '../../../../material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponentsComponent } from './list-components.component';
import { AddComponentComponent } from './add-component/add-component.component';
import { ListComponentComponent } from './list-component/list-component.component';
import { ComponentService } from '../../../../modules/service/component.service';

const router: Routes = [
  { path: '/', redirectTo: '/list', pathMatch: 'full' },
  {
    path: '', component: ListComponentsComponent,
    children: [
      { path: '', component: ListComponentComponent },
      { path: 'list', component: ListComponentComponent },
      { path: 'add', component: AddComponentComponent },
      { path: 'edit', component: AddComponentComponent },
      { path: 'view', component: AddComponentComponent },
    ]
  }
];
@NgModule({
  declarations: [ListComponentsComponent,AddComponentComponent, ListComponentComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(router),
    MaterialModule,
    SharedModule,
  ],
    providers: [
      ComponentService,
      DatePipe
  ]
})
export class ListComponentsModule { }
