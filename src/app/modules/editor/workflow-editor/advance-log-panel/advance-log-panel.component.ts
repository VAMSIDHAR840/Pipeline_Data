import { Component, EventEmitter, Input, Output, SimpleChange } from '@angular/core';
import { PipelineService } from '../../../../modules/service/pipeline.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { ConfirmDialogComponent } from '../modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-advance-log-panel',
  templateUrl: './advance-log-panel.component.html',
  styleUrls: ['./advance-log-panel.component.css']
})
export class AdvanceLogPanelComponent {
  @Input('pipelineInfo') pipelineInfo: any
  advanceLogs: any[] = []
  searchAdvanceLogs: string = '';
  logsLoading: boolean = false;
  expandAllAdvanceLogs: boolean = false;
  constructor(
    private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
    private dialog: MatDialog,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit() {
    if (this.pipelineInfo && this.pipelineInfo.pipelineId)
      this.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId)
  }

  getActiveLogsByPipelineId(id: string) {
    if (id) {
      this.advanceLogs = [];
      this.logsLoading = true;
      this.pipelineService.getPipelineByActiveLogs(id).subscribe(
        res => {
          if (res && res.hasOwnProperty('success') && res['success']) {
            this.advanceLogs = JSON.parse(res.data);
            this.advanceLogs = this.advanceLogs.map(log => {
              log.status = JSON.parse(log.status);
              return log;
            });
          }
          this.logsLoading = false;
          this.advanceLogs.forEach((log) => {
            if (log.status.conditions && log.status.conditions.length > 0) {
              log.status.conditions.forEach(logCond => {
                if (logCond.status === 'False') {
                  log.status.conditionError = true;
                }
              });
            }
          })
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.logs_loaded_successfully`), '', { type: 'success' });
        }, error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        });
    }
  }

  killOrphanPods() {
    if (!this.pipelineInfo.isRunning) {
      const dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`) ,
        content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_force_kill_Orphan_Pods`),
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
    this.pipelineService.killOrphanPods(this.pipelineInfo.pipelineId).subscribe(result => {
      if (result && result.success && result.data) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.orphan_pods_killed_successfully`), '', {
          type: 'success'
        });
        this.getActiveLogsByPipelineId(this.pipelineInfo.pipelineId);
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

  applyFilter(value) {
    this.searchAdvanceLogs = value.toLowerCase();
  }

  filteredAdvanceLogs(log, value) {
    return JSON.stringify(log).toLowerCase().includes(value)
  }

  toggleExpandAllAdvanceLogs(value) {
    this.expandAllAdvanceLogs = value;
  }

}
