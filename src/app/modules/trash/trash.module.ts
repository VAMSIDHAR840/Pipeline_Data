import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { SharedModule } from '../../shared/shared.module';

import { TrashComponent } from './trash.component';
import { TrashService } from '../service/trash.service';
import { ComponentLibraryModule } from 'component-library';

const routes: Routes = [
    {
        path: '',
        component: TrashComponent
    }
];

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        MaterialModule,
        SharedModule,
        ComponentLibraryModule
    ],
    declarations: [
        TrashComponent
    ],
    providers: [
        TrashService,
        DatePipe
    ],
    exports: [RouterModule]
})
export class TrashModule { }
