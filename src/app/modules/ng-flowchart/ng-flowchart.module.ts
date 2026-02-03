import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../material.module';

import { NgFlowchartComponent } from './ng-flowchart.component';
import { NgDragDropModule } from 'ng-drag-drop';
import { HoverComponent } from './hover-component/hover-component.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MaterialModule,
        NgDragDropModule.forRoot(),
        SharedModule
    ],
    declarations: [
        NgFlowchartComponent, 
        HoverComponent
    ],
    exports: [NgFlowchartComponent]
})
export class NgFlowchartModule { }
