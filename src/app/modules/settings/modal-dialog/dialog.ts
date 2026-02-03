import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface DialogData {
    header: string;
    body: string;
    optionNegative?: string;
    optionPositive?: string;
    runningPipeline?: string;
}

@Component({
    selector: 'app-dialog-component',
    templateUrl: 'app.dialog.html',
    styleUrls: ['app.dialog.css'],
})

export class AppDialogComponent {

    constructor(
        public dialogRef: MatDialogRef<AppDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}
