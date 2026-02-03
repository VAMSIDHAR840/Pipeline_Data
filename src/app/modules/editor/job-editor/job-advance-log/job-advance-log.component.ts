import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { JobsService } from '../../../../modules/service/jobs.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-job-advance-log',
  templateUrl: './job-advance-log.component.html',
  styleUrls: ['./job-advance-log.component.css']
})
export class JobAdvanceLogComponent {

  @Input('jobInfo') jobInfo: any
  advanceLogs: any[] = []
  searchAdvanceLogs: string = '';
  logsLoading: boolean = false;
  expandAllAdvanceLogs: boolean = false;
  constructor(
    private jobService: JobsService,
    private snackBarService: SnackBarService,
    private dialog: MatDialog,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit() { }

  getActiveLogsByJobId(id: string) {
    if (id) {
      this.advanceLogs = [];
      this.logsLoading = true;
      this.jobService.getJobByActiveLogs(id).subscribe(
        res => {
          if (res && res.hasOwnProperty('success') && res['success']) {
            for (const log of res.data) {
              log.status = JSON.parse(log.status);
            }
            this.advanceLogs = res.data || []
            this.advanceLogs.forEach((log) => {
              if (log.status?.conditions && log.status?.conditions.length > 0) {
                log.status.conditions.forEach(logCond => {
                  if (logCond.status === 'False') {
                    log.status.conditionError = true;
                  }
                });
              }
            })
          }
          this.logsLoading = false;
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.logs_loaded_successfully`) , '', { type: 'success' });
        }, error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        });
    }
  }

  applyFilter(value) {
    this.searchAdvanceLogs = value.toLowerCase();
  }

  filteredAdvanceLogs(log, value) {
    return JSON.stringify(log).toLowerCase().includes(value)
  }

  toggleExpandAllAdvanceLogs(value) {
    this.expandAllAdvanceLogs = value;
  }
  killOrphanPods() {
    if (!this.jobInfo.isRunning) {
      const dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`) ,
        content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_force_kill_Orphan_Pods`) ,
        action: 'delete-orphan-pods',
        reset: '-',
        showClose: false
      };
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '380px',
        data: dialogConfiguration,
        disableClose: true
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result.success && result.action === 'delete-orphan-pods') {
          this.forceKillOrphanPods()
        }
      })
    }
  }

  forceKillOrphanPods() {
    this.jobService.killOrphanPods(this.jobInfo.jobId,this.jobInfo.jobDefinition.name).subscribe(result => {
      if (result && result.success && result.data) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.orphan_pods_killed_successfully`)  , '', {
          type: 'success'
        });
        this.getActiveLogsByJobId(this.jobInfo.jobId);
      } else {
        const msg = result?.message || this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.unable_to_kill_Orphan_pods`)
        this.snackBarService.open(msg, 'Try Again!', {
          type: 'error'
        });
      }
    }, err => {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.unable_to_kill_Orphan_pods`), 'Try Again!', {
        type: 'error'
      });
    })
  }

}
