import { AfterViewInit, Component, Input, OnInit, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { PipelineService } from '../../../modules/service/pipeline.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-pod-log-list',
  templateUrl: './pod-log-list.component.html',
  styleUrls: ['./pod-log-list.component.css']
})
export class PodLogListComponent implements OnInit , AfterViewInit {
  logList = [];
  logListFilter = [];
  logsLoading: boolean = false;
  pods: Array<String> = [];
  selectedPod: String = '';
  errMsg: String = '';
  podData: any;
  todayDate: Date = new Date();
  date = new UntypedFormControl();
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = ['timestamp'];
  tableColumns : any[] = []
  @Input() type: string;

  @ViewChild(MatPaginator) paginator: MatPaginator;
   @ViewChild('timeStampDetails') timeStampDetails: TemplateRef<any>;

  constructor(
    private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit(): void { }

  ngAfterViewInit(): void { 
    this.tableColumns = [
      { columnDef: 'timestamp', header: 'timestamp' , template: this.timeStampDetails }
    ]
  }

  ngOnChanges(changes: SimpleChanges) { }

  getPodNames(data, isParent?) {
    this.logsLoading = true;
    this.podData = data;
    this.pipelineService.getPodLogs(data.name, data.id).subscribe(
      res => {
        this.pods = [];
        this.selectedPod = isParent ? '' : this.selectedPod;
        this.logList = isParent ? [] : this.logList;
        // this.logListFilter = isParent ? [] : this.logList;
        this.dataSource = new MatTableDataSource<any>(this.logList);
        if (res.success && res.data && res.data.length) {
          this.pods = res.data || [];
          if (isParent) {
            this.selectedPod = this.pods[0];
            this.getPodLogsByPodId();
          }
          this.logsLoading = false;
        } else {
          this.errMsg = res.message
          this.logsLoading = false;
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
        this.logsLoading = false;
      })
  }

  refresh() {
    this.getPodNames(this.podData);
    this.getPodLogsByPodId();
  }

  getPodLogsByPodId() {
    const podname: String = this.selectedPod
    if (this.todayDate < this.date.value || !podname) {
      this.errMsg = !podname ? 'Pod names not found' : 'Invalid Date'
      return
    }
    this.logsLoading = true;
    this.logList = [];
    this.errMsg = '';
    let startTime = this.date.value ? this.date.value.getTime() : '';
    this.pipelineService.getKubeLogs(podname, startTime).subscribe(
      res => {
        if (res.success && res.data) {
          if (res.data?.length)
            this.logList = res.data.filter(i => i.timestamp) || [];
            this.logListFilter = res.data.filter(i => i.timestamp) || [];
          this.dataSource = new MatTableDataSource<any>(this.logList);
          this.dataSource.paginator = this.paginator;
          this.logsLoading = false;
        } else {
          this.errMsg = res.message;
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

  onChangeDate() {
    this.getPodLogsByPodId()
  }

  downloadLogs() {
    const logsArr = [];
    if (this.logList && this.logList.length) {
      for (let logObj of this.logList) {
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
    element.setAttribute('download', `${this.selectedPod}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }

  applyFilter(filterValue: string) {
    if (filterValue !== '') {
      this.logList = this.logListFilter.filter((user) =>
        user.log?.toString().toLocaleLowerCase().includes(filterValue.toLocaleLowerCase())
      );
    } else {
      this.logList = [...this.logListFilter];
    }
  }

}
