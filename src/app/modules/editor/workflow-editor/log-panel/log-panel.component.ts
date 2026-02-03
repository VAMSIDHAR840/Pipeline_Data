import { Component, OnInit, Input } from '@angular/core';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { PipelineService } from '../../../../modules/service/pipeline.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-log-panel',
  templateUrl: './log-panel.component.html',
  styleUrls: ['./log-panel.component.css']
})

export class LogPanelComponent implements OnInit {

  @Input('pipelineInfo') pipelineInfo: any;
  logList: any[] = [];
  dupLogList: string = '';

  opened: boolean = false;
  logPanel: boolean = true;
  showSuccess: boolean = true;
  showError: boolean = true;
  logsLoading: boolean = false;
  numberOfLogs: number = 25;
  constructor(
    private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  filterChange() {
    const logs = JSON.parse(this.dupLogList)
    const errors = ['exception', 'Exception', 'error', 'Error']
    this.logList = logs.filter(l => (!this.showSuccess && !this.showError) ? (l.logType !== 'info' && l.logType !== errors.find(e => e === l.logType)) :
      (!this.showSuccess && this.showError) ? l.logType !== 'info' :
        (this.showSuccess && !this.showError) ? l.logType !== errors.find(e => e === l.logType) :
          logs)
  }

  getLogsByPipelineId(id: string, showMore?) {
    this.logList = [];
    this.logsLoading = true;
    this.numberOfLogs = showMore ? this.numberOfLogs + 25 : this.numberOfLogs;
    if (id) {
      this.pipelineService.getPipelineByLogs(id, this.numberOfLogs).subscribe(
        res => {
          if (res.success && res.data) {
            let logs = res.data;
            for (let log of logs) {
              this.logList.push({ logType: log['logType'].toLowerCase(), message: log['message'], timestamp: log['timestamp'] });
            }
            this.dupLogList = JSON.stringify(this.logList);
            this.filterChange();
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

  toggleLog() {
    this.opened = !this.opened;
  }

  closeLog() {
    this.logPanel = false;
  }

  ngOnInit() {
    if (this.pipelineInfo && this.pipelineInfo.pipelineId) {
      this.getLogsByPipelineId(this.pipelineInfo.pipelineId);
    }
  }

  applyFilter(filterValue: string) {
    this.filterChange();
    this.logList = this.logList.filter(log => log && log.message && log.message.toLowerCase().includes(filterValue.toLowerCase()));
  }

}