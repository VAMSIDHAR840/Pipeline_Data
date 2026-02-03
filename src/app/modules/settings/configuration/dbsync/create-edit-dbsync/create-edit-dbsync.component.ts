import { Component, EventEmitter, Output } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { DBSyncService } from '../../../../../modules/service/dbsync.service';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-create-edit-dbsync',
  templateUrl: './create-edit-dbsync.component.html',
  styleUrls: ['./create-edit-dbsync.component.css']
})
export class CreateEditDbsyncComponent {
  
  @Output('settingsAction') actionControl: EventEmitter<any> = new EventEmitter<any>();

  version: string;
  databaseOptions = {
    mssql: 'pipelineAllData.matOption.mssql',
    mongodb: 'pipelineAllData.matOption.mongodb',
    postgresql: 'pipelineAllData.matOption.postgresql',
    mysql: 'pipelineAllData.matOption.mysql',
    oracle: 'pipelineAllData.matOption.oracle',
    clickhouse: 'pipelineAllData.matOption.clickhouse',
    snowflake: 'pipelineAllData.matOption.snowflake',
    redshift: 'pipelineAllData.matOption.redshift'
  };
  editMode: boolean = false;
  certificateList: any[] = [];
  certificateLoader = false;
  dbSyncForm = new UntypedFormGroup({
    connectionId: new UntypedFormControl(''),
    connectionName: new UntypedFormControl('', [Validators.required, , Validators.maxLength(100)]),
    host: new UntypedFormControl('', Validators.required),
    port: new UntypedFormControl('', Validators.required),
    userName: new UntypedFormControl('', Validators.required),
    databaseName: new UntypedFormControl('', Validators.required),
    password: new UntypedFormControl(''),
    driver: new UntypedFormControl('', Validators.required),
    warehouse: new UntypedFormControl(''),
    schema: new UntypedFormControl(''),
    snowflakeRole: new UntypedFormControl(''),
    enableSSL: new UntypedFormControl(false),
    certificateFolder: new UntypedFormControl(''),
    connectionType: new UntypedFormControl(''),
    additionalParams: new UntypedFormControl(''),
    isActive: new UntypedFormControl('')
    
  });
  constructor(
    private snackBarService: SnackBarService,
    private dbSyncService: DBSyncService,
    private TranslatePipeService:TranslatePipeService
  ) { }

  resetSettingsForm() {
    this.editMode = false;
    this.dbSyncForm.reset();
  }

  bindSettingsForm(data): void {
    this.editMode = true;
    this.dbSyncForm.patchValue(data)
    this.dbSyncForm.controls['isActive'].setValue(true);
    if (this.dbSyncForm.get('connectionType').value === 'srv') {
      this.dbSyncForm.controls['port'].clearValidators();
    }
    if (this.dbSyncForm.get('driver').value !== 'snowflake') {
      this.dbSyncForm.controls['warehouse'].clearValidators();
    }
    if (this.dbSyncForm.get('enableSSL').value) {
      this.checkedSSL();
      this.dbSyncForm.controls['certificateFolder'].setValue(data.certificateFolder);
    }
  }

  getDriverImageName(key: string) {
    if (key) {
      if (key === 'mysql') return "MySQL";
      else if (key === 'mssql') return "MSSQL";
      else if (key === 'oracle') return "Oracle";
      else if (key === 'postgresql') return "Postgres";
      else if (key === "clickhouse") return "CLICKHOUSE";
      else if (key === 'mongodb') return 'Mongodb';
      else {
        return key;
      }
    } else {
      return false;
    }
  }

  closeDrawer() {
    this.actionControl.emit({ action: true, type: 'close' })
  }

  saveOrUpdate() {
    if (this.editMode) {
      this.updateSetting()
    } else {
      this.createSetting()
    }
  }

  updateSetting() {
    this.dbSyncService.updateSettings(this.dbSyncForm.value).subscribe(
      (resp) => {
        if (resp && resp.success && resp.data) {
          this.snackBarService.open(resp.message, "", {
            type: "success",
          });
        } else {
          this.snackBarService.open(resp.error, "Try Again!", {
            type: "error",
          });
        }
        this.actionControl.emit({ action: true, type: 'refresh' })
      },
      (error) => {
        this.actionControl.emit({ action: true, type: 'refresh' })
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  createSetting() {
    this.dbSyncForm.get("connectionId").setValue("");
    const data = this.dbSyncForm.value;
    data.enableSSL = data.enableSSL ? true : false;
    data.enableSSL ? data.certificateFolder : delete data.certificateFolder;
    this.dbSyncService.createSettings(data).subscribe(
      (resp) => {
        if (resp && resp.success) {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.setting_created_Successfully`) , "", {
            type: "success",
          });
        } else {
          this.snackBarService.open(resp.message, "", {
            type: "error",
          });
        }
        this.actionControl.emit({ action: true, type: 'refresh' })
      },
      (error) => {
        this.actionControl.emit({ action: true, type: 'refresh' })
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  driverChange() {
    if (this.dbSyncForm.get('driver').value === 'snowflake') {
      this.dbSyncForm.controls['warehouse'].setValidators(Validators.required);
      this.dbSyncForm.controls['warehouse'].setValue('');
      this.dbSyncForm.controls['schema'].setValue('');
      this.dbSyncForm.controls['snowflakeRole'].setValue('');
    } else {
      this.dbSyncForm.controls['warehouse'].clearValidators();
      this.dbSyncForm.controls['warehouse'].updateValueAndValidity();
    }
    this.dbSyncForm.get('connectionType').setValue('standard');
    this.dbSyncForm.controls['port'].setValidators(Validators.required);
    if (this.dbSyncForm.get('connectionType').value !== 'standard') {
      this.dbSyncForm.controls['port'].setValue('');
    }
    this.dbSyncForm.updateValueAndValidity();
  }

  typeChange() {
    if (this.dbSyncForm.get("connectionType").value === "standard") {
      this.dbSyncForm.controls["port"].setValidators(Validators.required);
    } else {
      this.dbSyncForm.controls["port"].clearValidators();
    }
    this.dbSyncForm.controls["port"].setValue("");
    this.dbSyncForm.updateValueAndValidity();
  }

  checkedSSL() {
    if (this.dbSyncForm.get('enableSSL').value) {
      this.certificateLoader = true;
      this.dbSyncService.getSslCertificateFolder().subscribe(result => {
        if (result && result.success === true) {
          if (result.settings && result.settings.length > 0) {
            this.certificateList = result.settings[0].settings ? JSON.parse(result.settings[0].settings) : [];
          }
        }
        this.certificateLoader = false
      }, err => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failed_to_get_Certificate_Folder`), "Try Again!", { type: "error" });
        this.certificateLoader = false
      })
      if (this.dbSyncForm.get('driver').value !== 'clickhouse') {
        this.dbSyncForm.controls['certificateFolder'].setValidators(Validators.required);
      }
    } else {
      this.dbSyncForm.controls['certificateFolder'].clearValidators();
    }
    this.dbSyncForm.controls['certificateFolder'].setValue('');
    this.dbSyncForm.updateValueAndValidity();
  }

}
