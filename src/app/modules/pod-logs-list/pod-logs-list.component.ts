import { AfterViewInit, Component, Input, OnInit, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { JobsService } from '../service/jobs.service';
import { MatPaginator } from '@angular/material/paginator';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import { MatDialogRef } from "@angular/material/dialog";
@Component({
  selector: 'app-pod-logs-list',
  templateUrl: './pod-logs-list.component.html',
  styleUrls: ['./pod-logs-list.component.css']
})
export class PodLogsListComponent implements OnInit , AfterViewInit {
  loader: boolean = false;
  displayedColumns: string[] = ['timestamp'];
  dataSource = new MatTableDataSource<any>([]);
  podLogs: object = null;
  hostNames = [];
  logList : any[] = [];
  tableColumns : any[] = []
  tableData: any[] = [];
  selectedhost: string = '';
  @Input('componentData') data;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('timeStampJobDetails') timeStampJobDetails: TemplateRef<any>;
  constructor(private _jobService: JobsService, private snackBarService: SnackBarService,public dialogRef: MatDialogRef<PodLogsListComponent>,) { }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void { 
    this.tableColumns = [
      { columnDef: 'timestamp', header: 'timestamp' , template: this.timeStampJobDetails }
    ]
  }

  closeDrawer() {
    this.dialogRef.close()
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.viewLogs(this.data.history)
  }

  viewLogs(history) {
    this.loader = true;
    const data = {
      jobId: history.jobId,
      jobInstanceId: history.jobInstanceId
    }
    this.podLogs = null
    this._jobService.viewPodLogs(data).subscribe(result => {
      if (result.success) {
        this.podLogs = JSON.parse(result.data);
        if (this.podLogs) {
          this.hostNames = Object.keys(this.podLogs)
          this.selectedhost = this.hostNames[0];
          this.changeHostnames();
        }
      } else if (result.Error) {
        this.snackBarService.open(result.Error, "Try Again!", {
          type: "error",
        });
      }
      this.loader = false;
    })
  }
  changeHostnames() {
    this.tableData = []
    this.logList = []
    this.tableData = JSON.parse(this.podLogs[this.selectedhost])
    this.logList = JSON.parse(this.podLogs[this.selectedhost])
    // this.dataSource = new MatTableDataSource<any>(JSON.parse(podLogs));
    // this.dataSource.paginator = this.paginator;
  }
  downloadPodLogs(selectedHost: string) {
    const logsArr = [];
    if (this.podLogs && selectedHost && this.podLogs[selectedHost]) {
      logsArr.push(`------------------------- ${selectedHost} -------------------------`);
      for (let logObj of JSON.parse(this.podLogs[selectedHost])) {
        let log = `${logObj.log}`;
        if (logObj?.timestamp) {
          log += ` ${logObj.timestamp}`;
        }
        logsArr.push(log);
      }
  
      const text = logsArr.join('\n');
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
      element.setAttribute('download', `${this.data.history.jobInstanceId}_${selectedHost}.txt`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  }
  applyFilter(filterValue: string) {
    if (filterValue !== '') {
      this.tableData = this.logList.filter((user) =>
        user.log?.toLocaleLowerCase().includes(filterValue.toLocaleLowerCase())
      );
    } else {
      this.tableData = [...this.logList];
    }
  }

}
