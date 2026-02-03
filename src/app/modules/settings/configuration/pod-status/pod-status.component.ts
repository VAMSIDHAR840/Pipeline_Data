import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { PodService } from "../../../service/pod-details.service";
import { SnackBarService } from "../../../../core/helper/snack-bar.service";
import { MatPaginator } from "@angular/material/paginator";
import { Router } from "@angular/router";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { MatSidenav } from "@angular/material/sidenav";
import { PodLogsComponent } from "./pod-logs/pod-logs.component";
import { CommonListTableComponent } from "../../../../shared/components/common-list-table/common-list-table.component";
import { FormControl, Validators } from "@angular/forms";
import { TranslatePipeService } from "../../../../core/services/translate-service/translate-pipe.service";
@Component({
  selector: "app-pod-status",
  templateUrl: "./pod-status.component.html",
  styleUrls: ["./pod-status.component.css"],
})
export class PodStatusComponent implements OnInit {
  tableColumns = [
    { columnDef: 'name', header: 'pipelineAllData.sameNames.name', class : 'text-left' , style: { width: '23%', color: 'var(--biz-primary-color)', 'font-weight': 'bold' } },
    { columnDef: 'status', header: 'pipelineAllData.sameNames.status', activeStatus: true, class: 'text-center', style: { width: '8%' } },
    { columnDef: 'createdAt', header: 'pipelineAllData.sameNames.created_At', class: 'text-center', format: { pipe: 'medium' }, style: { width: '13%' } },
    { columnDef: 'age', header: 'pipelineAllData.sameNames.age', class: 'text-center', style: { width: '10%' } },
    { columnDef: 'version', header: 'pipelineAllData.sameNames.version', class: 'text-center', style: { width: '10%' } },
    { columnDef: 'restarts', header: 'pipelineAllData.sameNames.restarts', class: 'text-center', style: { width: '8%' } },
    { columnDef: 'cpuUsage', header: 'pipelineAllData.sameNames.cpu', progressBar: 'cpuRequest', class: 'text-center', style: { width: '13%' } },
    { columnDef: 'memoryUsage', header: 'pipelineAllData.sameNames.memory', progressBar: 'memoryRequest', class: 'text-center', style: { width: '15%' } },
  ]
  tableData: any[] = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;

  podStatusList: PodData[] = [];
  loader: boolean = false;
  selectedRow: PodData;
  classPrimary : string = 'biz-btn-primary'
  @ViewChild(MatPaginator, { static: false }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort: MatSort;
  @ViewChild('podLogNav') podLogNav: MatSidenav;
  @ViewChild(PodLogsComponent) podLogsComponent: PodLogsComponent

  constructor(
    private podService: PodService,
    private snackBarService: SnackBarService,
    private router: Router,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit() {
    this.getPodDetails();
  }

  getPodDetails() {
    this.loader = true;
    this.podService.getPodDetails().subscribe(
      (result) => {
        this.podStatusList = [];
        if (result.success && result.data && result.data.length) {
          this.podStatusList = result.data;
          this.tableData = result.data || []
          for (let data of this.tableData) {
            if (data.restarts && parseFloat(data.restarts) > 0)
              data.rowBorderLeft = 'danger'
          }
          this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
          this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
        } else {
          this.commonListTableComponent.dataSource = new MatTableDataSource<any>([]);
        }
        this.loader = false;
      },
      (error) => {
        this.loader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }
  refreshPod(id) {
    this.podService.deletePod(id).subscribe(
      (data) => {
        if (data && data.success) {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.refresh_Successfully_done`) , "", {
            type: "success",
          });
        }
      },
      (error) => {
        this.loader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  applyFilter(filterValue: string) {
    this.commonListTableComponent.dataSource.filter = filterValue.trim().toLowerCase();
  }

  getPreviousDay(): Date {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay;
  }

  onSelectRow(podData: PodData) {
    this.podLogNav.open()
    this.selectedRow = podData
    this.podLogsComponent.logFilter = true
    this.podLogsComponent.startDate = new FormControl(this.getPreviousDay(), Validators.required);
    this.podLogsComponent.endDate = new FormControl(new Date(), Validators.required);
    this.podLogsComponent.getSelectedPodLog(this.selectedRow.name)
  }

  logActionControl(event) {
    switch (event.action) {
      case 'close':
        if (this.podLogNav.opened) this.podLogNav.close()
        break;
    }
  }

  actionControl(event) {
    switch (event.action) {
      case 'selectRow':
        this.podLogsComponent.date.patchValue('');
        this.onSelectRow(event.data)
        break;
    }

  }
}

export class PodData {
  age: string;
  cpuRequest: string;
  cpuUsage: string;
  createdAt: string;
  memoryRequest: string;
  memoryUsage: string;
  name: string;
  restarts: string;
  status: string;
  version: string;
}
