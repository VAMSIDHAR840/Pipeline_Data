import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { SchedulerComponent } from './scheduler.component';
import { SharedModule } from '../../shared/shared.module';

const routes: Routes = [
    {
        path: '',
        component: SchedulerComponent
    }
];

@NgModule({
    imports: [
        CommonModule,
        MaterialModule,
        SharedModule,
        RouterModule.forChild(routes)
    ],
    declarations: [
        SchedulerComponent
    ], providers: [
        DatePipe
    ]
})

export class SchedulerModule { }
