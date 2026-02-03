import { Component, HostListener, Inject, OnInit, ViewChild, } from "@angular/core";
import { UntypedFormControl, UntypedFormGroup, Validators, } from "@angular/forms";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { SnackBarService } from "../../../../core/helper/snack-bar.service";
import { DBSyncService } from "../../../service/dbsync.service";
import { Router } from "@angular/router";
import { AppDialogComponent } from "../../modal-dialog/dialog";
import { CommonListTableComponent } from "../../../../shared/components/common-list-table/common-list-table.component";
import { MatTableDataSource } from "@angular/material/table";
import { MatSidenav } from "@angular/material/sidenav";
import { CreateEditDbsyncComponent } from "./create-edit-dbsync/create-edit-dbsync.component";
import { TranslatePipeService } from "../../../../core/services/translate-service/translate-pipe.service";

@Component({
  selector: "app-dbsync",
  templateUrl: "./dbsync.component.html",
  styleUrls: ["./dbsync.component.css"],
})
export class DbsyncComponent implements OnInit {
  loader: boolean = true;
  selectedRow: any;
  isChecked: boolean = true;
  dataSyncDetail: DBSyncData;
  imgPath = "assets/images/component-icons/";
  tableData: any[] = [];
  displayedColumns: Array<string> = ['name', 'isRunning', 'action'];


  tableColumns = [
    { columnDef: 'pipelineName', header: 'pipelineAllData.sameNames.name', class : 'text-left' , style: { color: 'var(--biz-primary-color)', 'font-weight': 'bold' } },
    { columnDef: 'isRunning', header: 'pipelineAllData.DbsyncComponent.running_Status', activeStatus: true, class: 'text-center' },
    { columnDef: 'actions', header: 'pipelineAllData.sameNames.actions', class: 'text-center', disableSort: true }
  ]
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  @ViewChild(CreateEditDbsyncComponent, { static: false }) createEditDbsyncComponent: CreateEditDbsyncComponent;
  @ViewChild('formNav') formNav: MatSidenav;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor(
    private dbSyncService: DBSyncService,
    public dialog: MatDialog,
    private snackBarService: SnackBarService,
    private router: Router,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
    this.getDBSyncSettings();
    this.dbSyncService.getPipelinesUsingDBSync().subscribe(result => {
      result.data.forEach(data => {
        const pipeline = {
          isRunning: data.isRunning,
          pipelineId: data.pipelineId,
          pipelineName: data.pipelineName,
          actions: ['view']
        }
        this.tableData.push(pipeline);
        this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
      })
    });
  }

  actionControl(event) {
    if (event.action === "view") {
      this.router.navigateByUrl(`/editor?id=${event.data.pipelineId}`);
    }
  }

  getDBSyncSettings() {
    this.loader = true;
    this.dbSyncService.getSettings().subscribe(result => {
      if (result.success && result.data.length > 0) {
        this.dataSyncDetail = {
          connectionId: result?.data[0].connectionId,
          connectionName: result?.data[0].connectionName,
          host: result?.data[0].host,
          port: result?.data[0].port,
          userName: result?.data[0].userName,
          password: result?.data[0].password,
          databaseName: result?.data[0].databaseName,
          driver: result?.data[0].driver,
          connectionType: result?.data[0].connectionType,
          isActive: result?.data[0].isConnected,
          additionalParams: result?.data[0].additionalParams,
          warehouse: result?.data[0].warehouse,
          enableSSL: result?.data[0].enableSSL,
          certificateFolder: result?.data[0].certificateFolder,
          schema: result?.data[0].schema,
          snowflakeRole: result?.data[0].snowflakeRole,
          isChecked: result?.data[0].isConnected || false
        }
        this.onSelectRow(this.dataSyncDetail);
      } else {
        this.dataSyncDetail = null;
        this.selectedRow = null;
      }
      this.loader = false;
    }, error => {
      this.loader = false;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
        type: 'error'
      });
    })
  }

  deleteSetting(id) {
    const isRunningIdx = this.tableData.findIndex(db => db.isRunning);
    if (isRunningIdx > -1) {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.please_deactivate_the_pipelines_using_DBsync`), '', { type: "error" });
      this.loader = false;
    } else {
      const dialogRef = this.dialog.open(AppDialogComponent, {
        width: "350px",
        data: {
          header: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.delete_Setting`),
          body: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.do_you_want_to_delete_DBSync_Setting`
          ),
          optionPositive: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.delete`),
          optionNegative: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.cancel`),
        },
        disableClose: true,
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result === "DELETE") {
          this.dbSyncService.deleteSetting(id).subscribe(
            (result) => {
              if (result && result.success) {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.setting_deleted_Successfully`), "", {
                  type: "success",
                });
                this.getDBSyncSettings();
              }
            },
            (error) => {
              this.loader = false;
              this.snackBarService.open(
                this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.Oop_something_went_wrong`),
                "Try Again!",
                {
                  type: "error",
                }
              );
            }
          );
        }
      });
    }
  }

  pipelineNameToString(pipeline: Array<any>) {
    let pipelineName = "";
    for (let i = 0; i < pipeline.length; i++) {
      if (pipeline[i].isRunning) {
        pipelineName += pipeline[i].pipelineName;
      }
      if (i < pipeline.length - 1) {
        pipelineName += ", ";
      }
    }
    return pipelineName;
  }

  toggleConnection(dataSync) {
    this.loader = true;
    const isChecked = dataSync.isChecked !== true;
    const isRunningIdx = this.tableData.findIndex(db => db.isRunning);
    if (dataSync.isChecked && isRunningIdx > -1) {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.please_deactivate_the_pipelines_using_DBsync`), '', { type: "error" });
      this.loader = false;
      this.getDBSyncSettings();
    } else if (dataSync.isChecked && isRunningIdx === -1) {
      const dialogRef = this.dialog.open(AppDialogComponent, {
        width: "450px",
        data: {
          header: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.disconnect_Setting`),
          body: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.are_you_sure_want_to_disconnect_Data_Sync`),
          optionPositive: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.disconnect`),
          optionNegative: this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.headers.cancel`),
          runningPipeline: this.pipelineNameToString(this.tableData.filter(pipeline => pipeline.isRunning))
        },
        disableClose: true,
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result === "DISCONNECT") {
          this.processToggle(dataSync.connectionId, isChecked);
        } else {
          this.loader = false;
        }
      });
    } else {
      this.processToggle(dataSync.connectionId, isChecked);
    }
  }

  processToggle(id, status) {
    let connData = {
      connectionId: id,
      isConnected: status,
    };
    this.dbSyncService.toggleConnection(connData).subscribe(
      (resp) => {
        if (resp.success && resp.message.length > 0) {
          this.snackBarService.open(resp.message, "", {
            type: "success",
          });
          this.getDBSyncSettings();
        } else {
          if (resp && resp.error) {
            this.snackBarService.open(resp.error, "Try Again!", {
              type: "error",
            });
          } else {
            this.snackBarService.open(
              this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`),
              "Try Again!",
              { type: "error" }
            );
          }
          this.getDBSyncSettings();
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

  onSelectRow(dbSyncData: DBSyncData) {
    this.selectedRow = dbSyncData;
  }

  editSetting(setting) {
    this.formNav.open()
    this.createEditDbsyncComponent.bindSettingsForm(setting);
  }

  createSettingNew() {
    this.formNav.open()
    this.createEditDbsyncComponent.resetSettingsForm();
  }

  settingsActionControl(event) {
    if (event && event.action) {
      switch (event.type) {
        case 'close':
          this.formNav.opened ? this.formNav.close() : this.formNav.open();
          break;
        case 'refresh':
          this.formNav.opened ? this.formNav.close() : this.formNav.open();
          this.getDBSyncSettings();
        default:
          break;
      }
    }
  }
}
export class DBSyncData {
  connectionName: string;
  connectionId: string;
  host: string;
  port: string;
  userName: string;
  databaseName: string;
  password: string;
  driver: string;
  connectionType: string;
  isActive: boolean;
  enableSSL: boolean;
  certificateFolder: string;
  additionalParams: string;
  warehouse: string;
  schema: string;
  snowflakeRole: string;
  isChecked?: boolean;
}

