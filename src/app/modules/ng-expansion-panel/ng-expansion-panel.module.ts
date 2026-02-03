import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../material.module';
import { NgDragDropModule } from 'ng-drag-drop';
import { NgExpansionPanelComponent } from './ng-expansion-panel.component';
import { SharedModule } from '../../shared/shared.module';
import { ComponentLibraryModule } from 'component-library';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MaterialModule,
        SharedModule,
        NgDragDropModule.forRoot(),
        ComponentLibraryModule
    ],
    declarations: [NgExpansionPanelComponent],
    exports: [NgExpansionPanelComponent]
})
export class NgExpansionPanelModule { }
