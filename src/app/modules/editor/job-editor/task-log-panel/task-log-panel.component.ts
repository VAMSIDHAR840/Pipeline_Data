import { Component, Input, OnInit } from '@angular/core';
import { SnackBarService } from '../../../../../app/core/helper/snack-bar.service';
import { JobsService } from '../../../../../app/modules/service/jobs.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-task-log-panel',
  templateUrl: './task-log-panel.component.html',
  styleUrls: ['./task-log-panel.component.css']
})
export class TaskLogPanelComponent implements OnInit {
  logList = [];
  logsLoading: boolean = false;
  // socketCall: boolean = false;
  numberOfLogs: Number = 0;
  @Input('taskId') taskId: string;
  constructor(private jobservice: JobsService, 
    private snackBarService: SnackBarService,
  private TranslatePipeService:TranslatePipeService) { }

  ngOnInit(): void {
    this.getTaskLogs()
  }

  public getTaskLogs() {
    this.logList = [];
    if (this.taskId) {
      this.logsLoading = true;
      this.jobservice.getTaskByLogs(this.taskId, this.numberOfLogs).subscribe(
        res => {
          if (res.success && res.data) {
            this.logList = [];
            let logs = res.data;
            logs.forEach(log => {
              this.logList.unshift({
                logType: log['logType'].toLowerCase(),
                message: log['message'],
                timestamp: log['timestamp']
              });
            });
          }
          this.logsLoading = false;
        },
        error => {
          console.log(error);
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        });
    }
  }

}
