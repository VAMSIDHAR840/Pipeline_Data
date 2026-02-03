import { Component, OnInit, HostListener } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { LoggerService } from '../../../service/logger.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-logger',
  templateUrl: './logger.component.html',
  styleUrls: ['./logger.component.css']
})
export class LoggerComponent implements OnInit {

  options: UntypedFormGroup;
  resp: any;
  showLoader: boolean = true;
  classPrimary : string = "biz-btn-primary"

  constructor(private loggerService: LoggerService,
    private snackBarService: SnackBarService,
    fb: UntypedFormBuilder,
    private router: Router) {
    this.options = fb.group({
      customLog: '',
      duration: '',
      devLogs: '',
      uiLogs: '',
    });
  }

  ngOnInit() {
    this.getLogs();
  }

  getLogs() {
    this.loggerService.getLogs().subscribe(result => {
      this.showLoader = false;
      if (result && result.success) {
        this.resp = result.data;
        this.options.controls['customLog'].setValue(result.data.confDetails.customLog);
        this.options.controls['duration'].setValue(result.data.confDetails.duration);
        this.options.controls['devLogs'].setValue(result.data.confDetails.systemLog.devLogs);
        this.options.controls['uiLogs'].setValue(result.data.confDetails.systemLog.uiLogs);
      }
    })
  }

  updateLogs() {
    this.resp.confDetails.duration = this.options.controls['duration'].value.toString();
    this.showLoader = true;
    this.loggerService.updateLogs(this.resp).subscribe(result => {
      this.showLoader = false;
      if (result.success) {
        this.snackBarService.open(result.message, '', { type: 'success' });
      }
    });
  }

  isDurationValid(): boolean {
    const durationValue = this.options.controls['duration'].value;
    return durationValue !== null && durationValue !== '';
  }

}
