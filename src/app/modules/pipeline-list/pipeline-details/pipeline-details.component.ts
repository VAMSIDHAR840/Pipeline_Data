import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { PipelineAlertsService } from '../../service/pipeline-alerts.service';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { AlertHistoryComponent } from '../../editor/workflow-editor/modal-dialog/alert-history/alert-history.component';
import { ComponentConfigurationService } from '../../service/component-configuration.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-pipeline-details',
  templateUrl: './pipeline-details.component.html',
  styleUrls: ['./pipeline-details.component.css']
})
export class PipelineDetailsComponent implements OnInit , OnChanges {
  @Input('data') pipeline;
  @Input('users') users;
  totalConfig = {
    totalCpuUsed: 0,
    totalCpuLimit: 0,
    totalMemoryUsed: 0,
    totalMomoryLimit: 0
  }
  loaderConfig: boolean = false;

  constructor(private dialog: MatDialog,
    private pipelineAlertService: PipelineAlertsService,
    private _componentConfigurationService: ComponentConfigurationService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    // this.getTotalConfigUsed();
  }

  ngOnChanges():void {
    this.getTotalConfigUsed();
  }

  getTotalConfigUsed() {
    this.totalConfig = {
      totalCpuUsed: 0,
      totalCpuLimit: 0,
      totalMemoryUsed: 0,
      totalMomoryLimit: 0
    }
    this.loaderConfig = true;
    this._componentConfigurationService.getDPComponentConfig(this.pipeline.pipelineId).subscribe((result) => {
      if (result.success && result.data && result.data.length) {
        for (let component of result.data) {
          const componentConfig = {
            instanceId: component.componentInstId,
            deploymentType: '',
            configurationType: '',
            configuration: {},
            totalConfig: {},
          };
          const deploymentType = component.deploymentType;
          const configurationType = component.configurationType;
          const invocationMethodType = component.invocationMethodType;
          componentConfig.deploymentType = deploymentType;
          componentConfig.configurationType = configurationType
          if (deploymentType === "spark") {
            componentConfig.configuration = component.configuration.confDetails[configurationType][invocationMethodType]["spark"];
            const driver = componentConfig.configuration['driver']
            const executor = componentConfig.configuration['executor']
            componentConfig.totalConfig = {
              memLimit: (executor.maxInstances * parseInt(executor.memory)) + parseInt(driver.memory),
              memUsed: (executor.instances * parseInt(executor.memory)) + parseInt(driver.memory),
              cpuLimit: (executor.maxInstances * executor.core) + (driver.core || 0),
              cpuUsed: (executor.instances * executor.core) + (driver.core || 0)
            }
            this.totalConfig.totalCpuUsed = this.totalConfig.totalCpuUsed + componentConfig.totalConfig['cpuUsed'];
            this.totalConfig.totalCpuLimit = this.totalConfig.totalCpuLimit + componentConfig.totalConfig['cpuLimit'];
            this.totalConfig.totalMemoryUsed = this.totalConfig.totalMemoryUsed + componentConfig.totalConfig['memUsed'];
            this.totalConfig.totalMomoryLimit = this.totalConfig.totalMomoryLimit + componentConfig.totalConfig['memLimit'];
          } else if (deploymentType === "docker") {
            componentConfig.configuration = component.configuration.confDetails[configurationType][invocationMethodType]["nonspark"];
            const limit = componentConfig.configuration['limit']
            const request = componentConfig.configuration['request']
            componentConfig.totalConfig = {
              memLimit: limit.maxInstances * parseInt(limit.memory),
              memUsed: request.instances * parseInt(request.memory),
              cpuLimit: (limit.maxInstances * parseInt(limit.cpu)) / 1000,
              cpuUsed: (request.instances * parseInt(request.cpu)) / 1000
            }
            this.totalConfig.totalCpuUsed = this.totalConfig.totalCpuUsed + componentConfig.totalConfig['cpuUsed'];
            this.totalConfig.totalCpuLimit = this.totalConfig.totalCpuLimit + componentConfig.totalConfig['cpuLimit'];
            this.totalConfig.totalMemoryUsed = this.totalConfig.totalMemoryUsed + componentConfig.totalConfig['memUsed'];
            this.totalConfig.totalMomoryLimit = this.totalConfig.totalMomoryLimit + componentConfig.totalConfig['memLimit'];
          }
        };
      }
      this.loaderConfig = false;
    })
  }

  ignoreFailureComponents() {
    if (this.pipeline) {
      let dialogConfiguration = {
        title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.confirm`),
        content: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.are_you_sure_want_to_ignore_all_the_failure_components_in`) + ` ${this.pipeline?.pipelineDefinition?.name}?`,
        action: 'ignore-all-component',
        comment: 'Comment',
        reset: '-',
        showClose: false
      };
      this.confirmationDialog(dialogConfiguration);
    }
  }
  private confirmationDialog(dialogData): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: dialogData,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.success) {
        switch (result.action) {
          case 'ignore-all-component':
            this.pipelineAlertService.ignoreAllPipelineComponent(this.pipeline.pipelineId, { comment: result.comment }).subscribe(alertRes => {
              if (alertRes.success && alertRes.data) {
                this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                  `pipelineAllData.snackBar.failure_components_ignored_successfully`), '', { type: 'success' });
              }
              else {
                this.snackBarService.open(alertRes.message, 'Try Again!', { type: 'error' });
              }
            })
            break;
        }
      }
    })
  }

  pipelineAlertHistory() {
    const dialogConfiguration = {
      title: this.TranslatePipeService.BDBtranslateService(`pipelineAllData.dialogConfiguration.pipeline_Failure_Alert_History`),
      users: this.users,
      pipelineId: this.pipeline.pipelineId,
    };
    this.dialog.open(AlertHistoryComponent, {
      data: dialogConfiguration,
      panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
      position: { right: '0', top: '0' },
      minWidth: '33rem',
      height: 'calc(100vh - 40px)'
    });
  }

}
