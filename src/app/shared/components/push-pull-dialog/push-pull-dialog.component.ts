import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { JobsService } from '../../../modules/service/jobs.service';
import { Router } from '@angular/router';
export interface DialogData {
  action: string;
  branchname?: string;
  commitMessage: string;
  repo: string;
  commitData?: object;
  showOptionForGitOrVcs?: boolean;
  headerTitle?: string;
  type?: string,
  jobId?: string
}
@Component({
  selector: 'app-push-pull-dialog',
  templateUrl: './push-pull-dialog.component.html',
  styleUrls: ['./push-pull-dialog.component.css']
})
export class PushPullDialogComponent implements OnInit {
  version: string;
  jobChainList: any[] = [];

  constructor(
    private _jobService: JobsService,
    private router: Router,
    public dialogRef: MatDialogRef<PushPullDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {
    data.repo = data.type === 'Job' ? 'git' : '';
  }

  ngOnInit(): void {
    if(this.data && this.data.type === 'Job') {
      this._jobService.getJobChain(this.data.jobId).subscribe(result => {
        if(result.success) {
          this.jobChainList = result.data.filter(job => job.jobId !== this.data.jobId);
        }
      })
    }
  }

  navigateToJob(jobId: string) {
    this.router.navigateByUrl(`/job-editor?id=${jobId}`);
    this.onNoClick();
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

}
