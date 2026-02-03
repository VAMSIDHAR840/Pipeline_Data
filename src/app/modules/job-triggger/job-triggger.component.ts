import { Component, Inject, OnInit } from '@angular/core';
import { JobsService } from '../service/jobs.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-job-triggger',
  templateUrl: './job-triggger.component.html',
  styleUrls: ['./job-triggger.component.css']
})
export class JobTrigggerComponent implements OnInit {
  loader = false;
  copied = ''
  constructor(private jobservice: JobsService,
    public dialogRef: MatDialogRef<JobTrigggerComponent>,
    @Inject(MAT_DIALOG_DATA) public job: any) {
  }

  triggerData: any;

  ngOnInit(): void {
    this.getTriggeredJobs()
  }

  closeDrawer() {
    this.dialogRef.close();
  }

  copyValues(text) {
    navigator.clipboard.writeText(text).then(
      () => {
        this.copied = text;
        setTimeout(() => {
          this.copied = '';
        }, 500);
      },
      err => {
        console.error('Failed to copy text: ', err);
      }
    );
  }

  getTriggeredJobs() {
    this.loader = true;
    this.jobservice.getJobChain(this.job.jobId).subscribe(result => {
      if (result.success) {
        const data = result.data;
        this.triggerData = []
        for (let job of data) {
          const node = {
            name: job.jobDefinition.name,
            id: job.jobId,
            selected: job.jobId === this.job.jobId,
            data: job,
            children: [],
            parents: []
          };
          const isSuccessChildren = data.filter(j => j.triggerMetaData.triggeredByJobOnSuccess === job.jobId);
          const isFailedChildren = data.filter(j => j.triggerMetaData.triggeredByJobOnFailure === job.jobId);
          const successChildren: any[] = isSuccessChildren.map(j => { return { id: j.jobId, color: 'green' } });
          const failedChildren: any[] = isFailedChildren.map(j => { return { id: j.jobId, color: 'red' } });
          node.children = successChildren.concat(failedChildren)
          if (job.triggerMetaData.triggeredByJobOnSuccess) {
            node.parents.push(job.triggerMetaData.triggeredByJobOnSuccess)
          }
          if (job.triggerMetaData.triggeredByJobOnFailure) {
            node.parents.push(job.triggerMetaData.triggeredByJobOnFailure)
          }
          this.triggerData.push(node)
        }
      }
      this.loader = false;
    })
  }

}
