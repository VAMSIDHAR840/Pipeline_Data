import { OnInit, ViewChild, Component, HostListener } from '@angular/core';
import { SchedulerService } from '../service/scheduler.service';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { CommonListTableComponent } from '../../shared/components/common-list-table/common-list-table.component';
import { CompActionService } from '../../shared/service/comp-action.service';
import { Subscription } from 'rxjs';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
export interface SchedulerData {
  schedulerName: string;
  schedulerId: string;
  scheduleTime: string;
  pipelineId: string;
  nextRunTime: string;
  pipelineName: string;
}

export interface SchedulerHistory {
  triggredTime: Date;
  description: String;
}
@Component({
  selector: 'app-scheduler',
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.css']
})

export class SchedulerComponent implements OnInit {
  tableColumns1 = [
    { columnDef: 'schedulerName', style: { width: '25%' }, header: 'pipelineAllData.SchedulerComponent.scheduler_name' , class : 'text-left' },
    { columnDef: 'scheduleTime', style: { width: '25%' }, header: 'pipelineAllData.SchedulerComponent.scheduler_time', class: 'text-center' },
    { columnDef: 'nextRunTime', style: { width: '25%' }, header: 'pipelineAllData.SchedulerComponent.next_run_time', class: 'text-center' },
    { columnDef: 'pipelineName', style: { width: '25%' }, header: 'pipelineAllData.SchedulerComponent.pipeline_name', class: 'text-center', click: true, tooltip: 'pipelineAllData.sameNames.go_to_Pipeline' },
  ]
  tableColumns2 = [
    { columnDef: 'description', header: 'pipelineAllData.sameNames.description', class : 'text-left' , style: { width: '50%', "font-size": '10px' } },
    { columnDef: 'triggredTime', header: 'pipelineAllData.SchedulerComponent.triggered_Time', class : 'text-left' , style: { width: '50%', "font-size": '10px' }, format: { pipe: 'medium' } }
  ]

  tableData1: SchedulerData[] = [];
  tableData2: SchedulerHistory[] = [];
  @ViewChild('table1', { static: false }) commonListTableComponent1: CommonListTableComponent;
  @ViewChild('table2', { static: false }) commonListTableComponent2: CommonListTableComponent;


  selectedtablerow: string = 'none';
  schedulerName: string;

  private searchSubscription: Subscription

  loader: boolean

  constructor(private schedulerService: SchedulerService,
    private snackBarService: SnackBarService,
    private router: Router,
    private compActionService: CompActionService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit() {
    this.getAllSchedulers();
    this.searchSubscription = this.compActionService.search.subscribe(data => {
      if (this.tableData1 && this.commonListTableComponent1) {
        this.commonListTableComponent1.dataSource.filter = data.trim().toLowerCase();
      }
    });
  }

  ngOnDestroy() {
    if (this.searchSubscription)
      this.searchSubscription.unsubscribe();
  }

  getAllSchedulers() {
    this.loader = true;
    this.schedulerService.getAllScheduler().subscribe(
      data => {
        this.tableData1 = [];
        if (data.data.length > 0) {
          for (const scheduler of data.data) {
            const element = {
              schedulerName: scheduler.schedulerName,
              schedulerId: scheduler.schedulerId,
              scheduleTime: scheduler.scheduleTime,
              pipelineId: scheduler.pipelineId,
              nextRunTime: scheduler.nextRunTime,
              pipelineName: scheduler.pipelineName
            };
            this.tableData1.push(element);
            this.commonListTableComponent1.dataSource = new MatTableDataSource<any>(this.tableData1);
            this.commonListTableComponent1.dataSource.paginator = this.commonListTableComponent1.paginator
          }
          this.onselectRow(this.tableData1[0]);
          this.commonListTableComponent1.selectRow = this.tableData1[0];
        } else {
          this.commonListTableComponent1.dataSource = new MatTableDataSource<any>([]);
        }
        this.loader = false
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
          type: 'error'
        });
        this.loader = false
      }
    );
  }

  onselectRow(row) {
    this.selectedtablerow = row.schedulerId;
    this.schedulerName = row.schedulerName;
    this.schedulerService.getSchedulerHistory(row.schedulerId).subscribe(
      data => {
        this.tableData2 = [];
        if(data?.success === false) {
          this.commonListTableComponent2.dataSource = new MatTableDataSource<any>([]);
        }
        else if (data?.data.length > 0 && data?.success === true) {
          for (const history of data.data.reverse()) {
            const element = {
              triggredTime: history.triggredTime.slice(0, -5),
              description: history.description
            };
            this.tableData2.push(element);
          }
          this.commonListTableComponent2.dataSource = new MatTableDataSource<any>(this.tableData2);
        } else {
          this.commonListTableComponent2.dataSource = new MatTableDataSource<any>([]);
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
          type: 'error'
        });
      }
    )
  }

  actionControl2(event) {

  }

  actionControl1(event) {
    switch (event.action) {
      case 'selectRow': this.onselectRow(event.data);
        break;
      case 'click': this.openPipeline(event.data.pipelineId);
        break;
    }

  }

  openPipeline(id) {
    this.router.navigateByUrl(`${"/editor"}?id=${id}`);
  }
}
