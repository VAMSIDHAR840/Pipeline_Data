import { Component, Input, SimpleChanges } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { PipelineService } from '../../../service/pipeline.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-pod-logs',
  templateUrl: './pod-logs.component.html',
  styleUrls: ['./pod-logs.component.css']
})
export class PodLogsComponent {

  logList = [];
  logsLoading: boolean = false;
  pods: Array<String> = [];
  selectedPod: String = '';
  errMessage: String = '';
  successMes :String = ''
  todayDate: Date = new Date();
  @Input('componentId') componentId: string;
  @Input('pipelineId') pipelineId: string;
  apiComponent : boolean = false
  date = new UntypedFormControl();
  compId : string = ''
  compinsId : string = ''
  pipeId : string = ''

  constructor(private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.componentId) {
      this.date.patchValue('')
    }
  }

  getPodLogsList(data, type) {
    const logList = [];
    let tempLogs = type === 'show' ? data.reverse() : data;
    tempLogs.forEach(logObj => {
      let timeStampDate = null;
      if (logObj?.timestamp) {
        const date = new Date(logObj.timestamp);
        timeStampDate = date.toUTCString();
      }
      const log = logObj.log.trim();
      if (log.includes(':') && (log.split(':')[0].toLowerCase() === 'info' || log.split(':')[0].toLowerCase() === 'error' || log.split(':')[0].toLowerCase() === 'warning')) {
        logList.push({
          logType: log.split(':')[0].toLowerCase(),
          message: log,
          timestamp: timeStampDate
        });
      } else {
        if (logList.length === 0) {
          logList.push({
            logType: 'none',
            message: log,
            timestamp: timeStampDate
          });
        } else {
          logList[logList.length - 1].message = logList[logList.length - 1].message + '\n' + log;
          logList[logList.length - 1].timestamp = timeStampDate
        }
      }
    })
    return type === 'show' ? logList.reverse() : logList;
  }

  onChangeDate() {
    this.getPodLogsByPodId(this.selectedPod)
  }

  public getPodLogsByPodId(podname: String) {
    if (this.todayDate < this.date.value || !podname) {
      // const msg = !podname ? this.TranslatePipeService.BDBtranslateService(
      //   `pipelineAllData.snackBar.pod_Pipeline_may_not_be_Active`) : this.TranslatePipeService.BDBtranslateService(
      //     `pipelineAllData.snackBar.invalid_Date`)
      // this.snackBarService.open(msg, "Try Again!", {
      //   type: "error",
      // });
      return
    }
    this.logsLoading = true;
    this.logList = [];
    this.errMessage = '';
    let startTime = this.date.value ? this.date.value.getTime() : '';
    this.pipelineService.getKubeLogs(podname, startTime).subscribe(
      res => {
        if (res.success && res.data) {
          this.logList = this.getPodLogsList(res.data, 'show');
          if (this.logList.length === 1 && this.logList[0].logType === 'none' && this.logList[0].message === '') {
            this.logList.pop();
          }
          this.logsLoading = false;
        } else {
          if (res.message) {
            this.errMessage = res.message;
          }
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.pod_Pipeline_may_not_be_Active`), 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
        this.logsLoading = false;
      });
  }

  downloadList() {
    const logsArr = [];
    for (let logObj of this.logList) {
      let log = `${logObj.message}`;
      if (logObj?.timestamp) {
        log += ` ${logObj.timestamp}`;
      }
      logsArr.push(log);
    }
    const anchorElement = document.createElement('a');
    anchorElement.setAttribute('href', 'data:text/plain;charset=utf-8,' + logsArr.join('\n'));
    anchorElement.setAttribute('download', `${this.selectedPod}.txt`);
    anchorElement.style.display = 'none';
    document.body.appendChild(anchorElement);
    anchorElement.click();
    document.body.removeChild(anchorElement);
  }

  public getPodLogs(compId: string, pipelineId: string,componentId:string) {
    this.compinsId = compId
    this.pipeId = pipelineId
    this.compId = componentId
    this.apiComponent  = componentId === 'comp_16188590124008978' ? true : false
    this.logList = [];
    this.pods = [];
    this.successMes = ''
    if (compId && pipelineId && componentId !== 'comp_16188590124008978') {
      this.logsLoading = true;
      this.pipelineService.getPodLogs(compId, pipelineId).subscribe(
        res => {
          if (res.success && res.data) {
            this.pods = res.data;
            this.selectedPod = this.pods[0];
            this.successMes = res?.message
            this.getPodLogsByPodId(this.selectedPod);
            this.logsLoading = false;
          } else {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.pod_Pipeline_may_not_be_Active`), 'Try Again!', {
              type: 'error'
            });
            this.logsLoading = false;
          }
        },
        error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        });
    }
  }

}
