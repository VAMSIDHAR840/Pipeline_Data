import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { JobBaseInfoService } from '../../../../service/job-base-info.service';
import { AppDialogComponent } from '../../../modal-dialog/dialog';
import { CommonListTableComponent } from '../../../../../shared/components/common-list-table/common-list-table.component';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-list-job-baseinfo',
  templateUrl: './list-job-baseinfo.component.html',
  styleUrls: ['./list-job-baseinfo.component.css']
})
export class ListJobBaseinfoComponent implements OnInit {
  loader: boolean = false;

  tableColumns = [
    { columnDef: 'name', header: 'pipelineAllData.sameNames.name', class: 'text-left' , style: { color: 'var(--biz-primary-color)', 'font-weight': 'bold' } },
    {
      columnDef: 'imagePath', header: 'pipelineAllData.sameNames.type', img: true, class: 'text-center', style: { width: '25%' }
    },
    { columnDef: 'version', header: 'pipelineAllData.sameNames.version', class: 'text-center' },
    { columnDef: 'actions', header: 'pipelineAllData.sameNames.actions', class: 'text-center', disableSort: true }
  ]
  tableData: any[] = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor(private dialog: MatDialog,
    public jobbaseinfoservice: JobBaseInfoService,
    private router: Router,
    private snackbarservice: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    this.getJobBaseInfo()
  }

  getJobBaseInfo() {
    this.loader = true
    this.jobbaseinfoservice.getAllJobBaseInfo().subscribe(result => {
      this.tableData = [];
      if (result?.success && result?.data) {
        for (let i = 0; i < result.data.length; i++) {
          const element = result.data[i];
          const actions = ['view']
          element.actions = actions
          this.tableData.push(element)
          this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
          this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
        }
        this.loader = false
      } else {
        this.commonListTableComponent.dataSource = new MatTableDataSource<any>([]);
        this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    }, error => {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      this.loader = false;
    })
  }

  applyFilter(filterValue: string) {
    this.commonListTableComponent.dataSource.filter = filterValue.trim().toLowerCase();
  }

  actionControl(event) {
    switch (event.action) {
      case 'view': this.viewJobBaseInfo(event.data);
        break;
      case 'delete': this.deleteJobBaseInfo(event.data.jobBaseInfoId)
        break;
    }
  }

  viewJobBaseInfo(row) {
    this.router.navigateByUrl(`settings/config/jobBaseInfo/view?id=${row.jobBaseInfoId}`);
  }

  deleteJobBaseInfo(id: string) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete_Job_BaseInfo`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_this_Job_BaseInfo`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === 'DELETE') {
        this.jobbaseinfoservice.deleteJobBaseInfo(id).subscribe(data => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.succesfully_Job_BaseInfo_deleted`), '', { type: 'success' });
          this.getJobBaseInfo();
        }, error => {
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        });
      }
    });
  }
}
