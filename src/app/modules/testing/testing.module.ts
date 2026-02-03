import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';
import { MaterialModule } from '../../material.module';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { TestingService } from '../service/testing.service';
import { SchemaViewer, FailureReportViewer, TestingComponent } from './testing.component';
import { TestCaseDialog } from './testing.component';
import { SharedModule } from '../../shared/shared.module';
import { WebsocketService } from '../service/websocket.service';
import { ComponentLibraryModule } from 'component-library';
import { ReportViewerComponent } from './report-viewer/report-viewer.component'

const routes: Routes = [
    {
        path: '',
        component: TestingComponent
    }
];

@NgModule({
    imports: [
        FormsModule,
        ReactiveFormsModule,
        CommonModule,
        MaterialModule,
        NgxJsonViewerModule,
        SharedModule,
        RouterModule.forChild(routes),
        ComponentLibraryModule
    ],
    declarations: [
        TestingComponent,
        TestCaseDialog,
        SchemaViewer,
        FailureReportViewer,
        ReportViewerComponent
    ],
    providers: [
        WebsocketService,
        TestingService,
        DatePipe
    ]
})

export class TestingModule { }
