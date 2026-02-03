import { Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { SearchBarComponent } from '../../../../../shared/components/search-bar/search-bar.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { PodService } from '../../../../../modules/service/pod-details.service';
import { FormControl, Validators } from '@angular/forms';
import { MatMenuTrigger } from '@angular/material/menu';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-pod-logs',
  templateUrl: './pod-logs.component.html',
  styleUrls: ['./pod-logs.component.css'],
})
export class PodLogsComponent implements OnInit, OnChanges {
  loader: boolean = false;
  @Input('data') data;
  podLogs = []
  podLogsString: string;
  date = new FormControl
  displayedColumns: string[] = ['timestamp'];
  dataSource = new MatTableDataSource<any>([]);
  classPrimary : string = 'biz-btn-primary'
  @ViewChild(MatPaginator) paginator: MatPaginator;

  isShowAllLogs: boolean = true;
  logFilter: boolean = true;
  logdata: any[] = []
  minValue = null;
  highValue = null;
  startDate = new FormControl(this.getPreviousDay(), Validators.required);
  endDate = new FormControl(new Date(), Validators.required);
  currentTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  getPreviousDay(): Date {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay;
  }

  log: any[] = []
  @ViewChild(SearchBarComponent) SearchBarComponent: SearchBarComponent
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  @Output("logAction") actionControl: EventEmitter<any> =
    new EventEmitter<any>();
  constructor(private snackBarService: SnackBarService,
    private podService: PodService,
  private TranslatePipeService:TranslatePipeService) { }

  ngOnInit(): void {
  }

  ngOnChanges() {
    this.minValue = null;
    this.highValue = null;
    this.logFilter = true
  }

  setTableData() {
    this.dataSource = new MatTableDataSource<any>(this.podLogs);
    this.dataSource.paginator = this.paginator;
  }

  lastTime(minutes: number) {
    this.endDate.setValue(new Date());
    const milliseconds = minutes * 60 * 1000;
    const oneMinuteAgo = new Date(new Date().getTime() - milliseconds);
    this.startDate.setValue(oneMinuteAgo);
  }

  onDateChange(event) {
    if (event.value) {
      const lastHour = event.value.setHours(23, 59, 0, 0)
      this.endDate.setValue(new Date(lastHour));
    }
  }

  applyDateRange() {
    this.logFilter = false
    this.minValue = new Date(this.startDate.value).getTime();
    this.highValue = new Date(this.endDate.value).getTime();
    this.getSelectedPodLog(this.data?.name);
  }

  showAllLogs() {
    if (this.isShowAllLogs) {
      this.minValue = null;
      this.highValue = null;
      this.getSelectedPodLog(this.data?.name);
    } else {
      this.startDate = new FormControl(this.getPreviousDay(), Validators.required);
      this.endDate = new FormControl(new Date(), Validators.required);
      this.applyDateRange();
    }
  }

  findLeastTimestamp(timestamps: (string | null | undefined)[]): string | null {
    this.minValue = null
    this.highValue = null
    const validTimestamps = timestamps.filter(timestamp => timestamp !== null && timestamp !== undefined) as string[];
    if (validTimestamps.length === 0) {
      return null;
    }
    const leastTimestamp = validTimestamps.reduce((min, current) => {
      return new Date(current) < new Date(min) ? current : min;
    });
    this.minValue = new Date(leastTimestamp).getTime()
    this.highValue = new Date(this.endDate.value).getTime();
  }

  getSelectedPodLog(name) {
    this.loader = true;
    this.podLogs = []
    this.logdata = []
    if (this.logFilter) {
      this.minValue = null
      this.highValue = null
    }
    this.podService.getPodLogs(name, this.minValue, this.highValue).subscribe(result => {
      if (result && result.success && result.data.length) {
        this.loader = false;
        for (let item of result.data) {
          item.timestamp ? this.podLogs.push(item) : this.podLogs;
          this.logdata.push(item.timestamp)
        }
        if (this.logFilter) {
          this.findLeastTimestamp(this.logdata)
        }
        this.podLogsString = JSON.stringify(this.podLogs);
        if (this.podLogs.length !== 0 && this.podLogsString.length !== 0) {
          this.resetSearch()
        }
        this.setTableData();
      } else {
        this.loader = false;
        this.snackBarService.open(result.data[0].error, "", { type: "error" });
      }
    }, (error) => {
      this.loader = false;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , "Try Again!", {
        type: "error",
      });
    })
  }

  resetSearch() {
    this.SearchBarComponent.reset();
  }

  downloadPodLogs() {
    const logsArr = [];
    const logList = JSON.parse(this.podLogsString)
    if (logList && logList.length) {
      for (let logObj of this.podLogs) {
        let log = `${logObj.log}`;
        if (logObj?.timestamp) {
          log += ` ${logObj.timestamp}`;
        }
        logsArr.push(log);
      }
    }
    const text = logsArr.join('\n');
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', `${this.data.name}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }

  onChangeDate() {
    this.getSelectedPodLog(this.data?.name)
  }

  actions(action) {
    this.date.patchValue('')
    this.actionControl.emit({ action });
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}
