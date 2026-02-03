import { Component, ViewChild } from "@angular/core";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { CreateJobDialogComponent } from "../../modules/editor/job-editor/create-job-dialog/create-job-dialog.component";
import { CreatePipelineComponent } from "../../modules/editor/workflow-editor/modal-dialog/create-pipeline/create-pipeline.component";
import { IPipeline } from "../../modules/model/pipeline";
import { Store } from "@ngrx/store";
import { EventState } from "../../modules/editor/model/event-state";
import { SnackBarService } from "../../core/helper/snack-bar.service";
import { IJob } from "../../modules/model/job";
@Component({
    selector: 'app-create-popup',
    templateUrl: './create-popup.component.html',
    styleUrls: ['./create-popup.component.css']
})
export class CreatePopupComponent {
    constructor(
        private dialog: MatDialog,
        private dialogRef: MatDialogRef<CreatePopupComponent>,
        private router: Router,
        private snackBarService: SnackBarService,
    ) { }

    isPipelineRunning: boolean = false;
    pipelineIntervalTimer: any;
    loaderSpinner: boolean = false;
    loaderjobSpinner: boolean = false;
    pipelineInfo: IPipeline;
    pipelineName: string = '';
    jobInfo: IJob;
    isJobRunning: boolean = false;
    jobName: string = '';
    classPrimary : string = 'biz-btn-primary'

    private createJob(): void {
        this.loaderjobSpinner = true;
        const dialogRef = this.dialog.open(CreateJobDialogComponent, {
            width: '750px',
            data: {
                mode: 'Create'
            },
            disableClose: true,
            height: '86vh'
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.router.navigateByUrl(`${"/job-editor"}?id=${result.data.jobId}`);
                this.closePopup()
            }
        })
    }

    private createPipelineDialog(): void {
        this.loaderSpinner = true;
        const dialogRef = this.dialog.open(CreatePipelineComponent, {
            width: '470px',
            data: {
                mode: 'Create',
            },
            disableClose: true,
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result && result.success) {
                this.router.navigateByUrl(`/editor?id=${result.data.pipelineId}`);
                this.closePopup()
            }
        });
    }
    selectNav(nav: string): void {
        if (nav === 'pipeline') {
            this.createPipelineDialog();
        }
        if (nav === 'job') {
            this.createJob()
        }
    }

    closePopup() {
        this.dialogRef.close();
    }
}