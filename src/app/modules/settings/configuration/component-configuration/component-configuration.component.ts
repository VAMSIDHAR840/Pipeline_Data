import { Component, OnInit, HostListener } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { DefaultComponentConfService } from '../../../../modules/service/default-component-conf.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { Router } from '@angular/router';
import { JobsService } from '../../../../modules/service/jobs.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-component-configuration',
  templateUrl: './component-configuration.component.html',
  styleUrls: ['./component-configuration.component.css']
})
export class ComponentConfigurationComponent implements OnInit {

  createConfigurationForm: UntypedFormGroup;
  createConfigurationFormJob: UntypedFormGroup;
  progressFlag: boolean = false;
  progressFlagJob: boolean = false;
  confData: Object;
  confDataJob: Object;

  pipelineConf: any = 'low';
  pipelineConfType: any = 'batch';
  pipelineType: any = 'spark';

  jobConf: any = 'low';
  jobType: any = 'spark';
  isArabic: boolean = navigator.language === 'ar';
  classPrimary : string = 'biz-btn-primary'

  constructor(private fb: UntypedFormBuilder,
    private defaultComponentConfService: DefaultComponentConfService,
    private _jobService: JobsService,
    private snackbar: SnackBarService,
    private router: Router,
    private TranslatePipeService : TranslatePipeService
  ) {
    this.createConfigurationForm = this.fb.group({
      cpu_limit_high_batch_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_high_batch_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_high_batch_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_high_batch_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_high_batch_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_high_batch_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_high_batch_S: ['', [Validators.required]],
      core_driver_high_batch_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_high_batch_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_high_batch_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_high_batch_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_high_batch_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_high_batch_S: ['', [Validators.required, Validators.min(1)]],

      cpu_limit_medium_batch_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_medium_batch_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_medium_batch_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_medium_batch_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_medium_batch_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_medium_batch_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_medium_batch_S: ['', [Validators.required]],
      core_driver_medium_batch_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_medium_batch_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_medium_batch_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_medium_batch_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_medium_batch_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_medium_batch_S: ['', [Validators.required, Validators.min(1)]],

      cpu_limit_low_batch_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_low_batch_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_low_batch_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_low_batch_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_low_batch_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_low_batch_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_low_batch_S: ['', [Validators.required]],
      core_driver_low_batch_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_low_batch_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_low_batch_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_low_batch_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_low_batch_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_low_batch_S: ['', [Validators.required, Validators.min(1)]],

      cpu_limit_high_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_high_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_high_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_high_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_high_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_high_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_high_realtime_S: ['', [Validators.required]],
      core_driver_high_realtime_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_high_realtime_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_high_realtime_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_high_realtime_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_high_realtime_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_high_realtime_S: ['', [Validators.required, Validators.min(1)]],

      cpu_limit_medium_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_medium_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_medium_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_medium_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_medium_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_medium_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_medium_realtime_S: ['', [Validators.required]],
      core_driver_medium_realtime_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_medium_realtime_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_medium_realtime_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_medium_realtime_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_medium_realtime_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_medium_realtime_S: ['', [Validators.required, Validators.min(1)]],

      cpu_limit_low_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_low_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      maxInstances_limit_low_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_request_low_realtime_NS: ['', [Validators.required, Validators.min(100)]],
      instances_request_low_realtime_NS: ['', [Validators.required, Validators.min(1)]],
      memory_request_low_realtime_NS: ['', [Validators.required, Validators.min(250)]],
      corelimit_driver_low_realtime_S: ['', [Validators.required]],
      core_driver_low_realtime_S: ['', [Validators.required, Validators.min(.1)]],
      memory_driver_low_realtime_S: ['', [Validators.required, Validators.min(250)]],
      core_executor_low_realtime_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_low_realtime_S: ['', [Validators.required, Validators.min(250)]],
      instances_executor_low_realtime_S: ['', [Validators.required, Validators.min(1)]],
      maxInstances_executor_low_realtime_S: ['', [Validators.required, Validators.min(1)]],
    });

    // Job configuration form
    this.createConfigurationFormJob = this.fb.group({
      cpu_driver_high_S: ['', [Validators.required, Validators.min(0.1)]],
      memory_driver_high_S: ['', [Validators.required, Validators.min(512)]],
      cpu_executor_high_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_high_S: ['', [Validators.required, Validators.min(512)]],
      instances_executor_high_S: ['', [Validators.required, Validators.min(1)]],
      cpu_driver_medium_S: ['', [Validators.required, Validators.min(0.1)]],
      memory_driver_medium_S: ['', [Validators.required, Validators.min(512)]],
      cpu_executor_medium_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_medium_S: ['', [Validators.required, Validators.min(512)]],
      instances_executor_medium_S: ['', [Validators.required, Validators.min(1)]],
      cpu_driver_low_S: ['', [Validators.required, Validators.min(0.1)]],
      memory_driver_low_S: ['', [Validators.required, Validators.min(512)]],
      cpu_executor_low_S: ['', [Validators.required, Validators.min(1)]],
      memory_executor_low_S: ['', [Validators.required, Validators.min(512)]],
      instances_executor_low_S: ['', [Validators.required, Validators.min(1)]],
      cpu_limit_high_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_high_NS: ['', [Validators.required, Validators.min(250)]],
      cpu_request_high_NS: ['', [Validators.required, Validators.min(100)]],
      memory_request_high_NS: ['', [Validators.required, Validators.min(250)]],
      instances_request_high_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_limit_medium_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_medium_NS: ['', [Validators.required, Validators.min(250)]],
      cpu_request_medium_NS: ['', [Validators.required, Validators.min(100)]],
      memory_request_medium_NS: ['', [Validators.required, Validators.min(250)]],
      instances_request_medium_NS: ['', [Validators.required, Validators.min(1)]],
      cpu_limit_low_NS: ['', [Validators.required, Validators.min(100)]],
      memory_limit_low_NS: ['', [Validators.required, Validators.min(250)]],
      cpu_request_low_NS: ['', [Validators.required, Validators.min(100)]],
      memory_request_low_NS: ['', [Validators.required, Validators.min(250)]],
      instances_request_low_NS: ['', [Validators.required, Validators.min(1)]],
    });

  }

  ngOnInit() {
    this.progressFlag = true;
    this.defaultComponentConfService.getDefaultConfiguration().subscribe(
      data => {
        this.confData = data;
        const cp = Object.keys(data.data.confDetails);
        cp.forEach(ct => {
          const cType = Object.keys(data.data.confDetails[ct]);
          cType.forEach(cc => {
            const cr = Object.keys(data.data.confDetails[ct][cc]);
            cr.forEach(cs => {
              switch (cs) {
                case 'spark':
                  this.createConfigurationForm.controls['core_driver_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['driver']['core']));
                  this.createConfigurationForm.controls['memory_driver_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['driver']['memory']));
                  this.createConfigurationForm.controls['corelimit_driver_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['driver']['corelimit']));
                  this.createConfigurationForm.controls['core_executor_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['executor']['core']));
                  this.createConfigurationForm.controls['memory_executor_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['executor']['memory']));
                  this.createConfigurationForm.controls['instances_executor_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['executor']['instances']));
                  this.createConfigurationForm.controls['instances_executor_' + ct + '_' + cc + '_S'].addValidators(Validators.max(parseFloat(data.data.confDetails[ct][cc][cs]['executor']['maxInstances'])));
                  this.createConfigurationForm.controls['maxInstances_executor_' + ct + '_' + cc + '_S'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['executor']['maxInstances']));
                  break;
                case 'nonspark':
                  this.createConfigurationForm.controls['cpu_limit_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['cpu']));
                  this.createConfigurationForm.controls['memory_limit_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['memory']));
                  this.createConfigurationForm.controls['maxInstances_limit_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['maxInstances']));
                  this.createConfigurationForm.controls['cpu_request_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['request']['cpu']));
                  this.createConfigurationForm.controls['cpu_request_' + ct + '_' + cc + '_NS'].addValidators(Validators.max(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['cpu'])));
                  this.createConfigurationForm.controls['instances_request_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['request']['instances']));
                  this.createConfigurationForm.controls['instances_request_' + ct + '_' + cc + '_NS'].addValidators(Validators.max(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['maxInstances'])));
                  this.createConfigurationForm.controls['memory_request_' + ct + '_' + cc + '_NS'].setValue(parseFloat(data.data.confDetails[ct][cc][cs]['request']['memory']));
                  this.createConfigurationForm.controls['memory_request_' + ct + '_' + cc + '_NS'].addValidators(Validators.max(parseFloat(data.data.confDetails[ct][cc][cs]['limit']['memory'])));
                  break;
              }
            })
          })
        });
        this.progressFlag = false;
      },
      error => {
        this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
          type: 'error'
        });
        this.progressFlag = false;
      });

    // Job service call
    this.progressFlagJob = true;
    this._jobService.getDefaultConfig().subscribe(data => {
      this.confDataJob = data;
      const dc = Object.keys(data.data.confDetails.DockerConfig);
      dc.forEach(ct => {
        this.createConfigurationFormJob.controls['cpu_limit_' + ct + '_NS'].setValue(parseFloat(data.data.confDetails.DockerConfig[ct]['cpuLimit']));
        this.createConfigurationFormJob.controls['memory_limit_' + ct + '_NS'].setValue(parseFloat(data.data.confDetails.DockerConfig[ct]['memoryLimit']));
        this.createConfigurationFormJob.controls['cpu_request_' + ct + '_NS'].setValue(parseFloat(data.data.confDetails.DockerConfig[ct]['cpuRequest']));
        this.createConfigurationFormJob.controls['cpu_request_' + ct + '_NS'].addValidators(Validators.max(parseFloat(data.data.confDetails.DockerConfig[ct]['cpuLimit'])));
        this.createConfigurationFormJob.controls['memory_request_' + ct + '_NS'].setValue(parseFloat(data.data.confDetails.DockerConfig[ct]['memoryRequest']));
        this.createConfigurationFormJob.controls['memory_request_' + ct + '_NS'].addValidators(Validators.max(parseFloat(data.data.confDetails.DockerConfig[ct]['memoryLimit'])));
        this.createConfigurationFormJob.controls['instances_request_' + ct + '_NS'].setValue(parseFloat(data.data.confDetails.DockerConfig[ct]['instances']));
      });
      const sc = Object.keys(data.data.confDetails.SparkConfig);
      sc.forEach(ct => {
        this.createConfigurationFormJob.controls['cpu_driver_' + ct + '_S'].setValue(parseFloat(data.data.confDetails.SparkConfig[ct]['driverCpu']));
        this.createConfigurationFormJob.controls['memory_driver_' + ct + '_S'].setValue(parseFloat(data.data.confDetails.SparkConfig[ct]['driverMemory']));
        this.createConfigurationFormJob.controls['cpu_executor_' + ct + '_S'].setValue(parseFloat(data.data.confDetails.SparkConfig[ct]['executorCpu']));
        this.createConfigurationFormJob.controls['memory_executor_' + ct + '_S'].setValue(parseFloat(data.data.confDetails.SparkConfig[ct]['executorMemory']));
        this.createConfigurationFormJob.controls['instances_executor_' + ct + '_S'].setValue(parseFloat(data.data.confDetails.SparkConfig[ct]['numExecutors']));
      });
      this.progressFlagJob = false;
    },
      error => {
        this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
          type: 'error'
        });
        this.progressFlagJob = false;
      });
  }

  inputkeyup(ev, min, key) {
    this.createConfigurationForm.controls[key].setValue(parseFloat(this.createConfigurationForm.value[key]))
    this.createConfigurationForm.controls[key].setValidators([Validators.required, Validators.min(min), Validators.max(ev.target.value)]);
    this.createConfigurationForm.controls[key].updateValueAndValidity()
  }

  saveConfigurationJob() {
    if (this.createConfigurationFormJob.touched) {
      const dc = Object.keys(this.confDataJob['data'].confDetails.DockerConfig);
      dc.forEach(ct => {
        this.confDataJob['data'].confDetails.DockerConfig[ct]['cpuLimit'] = this.createConfigurationFormJob.value['cpu_limit_' + ct + '_NS'].toString() + 'm';
        this.confDataJob['data'].confDetails.DockerConfig[ct]['memoryLimit'] = this.createConfigurationFormJob.value['memory_limit_' + ct + '_NS'].toString() + 'Mi';
        this.confDataJob['data'].confDetails.DockerConfig[ct]['cpuRequest'] = this.createConfigurationFormJob.value['cpu_request_' + ct + '_NS'] + 'm';
        this.confDataJob['data'].confDetails.DockerConfig[ct]['memoryRequest'] = this.createConfigurationFormJob.value['memory_request_' + ct + '_NS'].toString() + 'Mi';
        this.confDataJob['data'].confDetails.DockerConfig[ct]['instances'] = this.createConfigurationFormJob.value['instances_request_' + ct + '_NS'];
      })
      const sc = Object.keys(this.confDataJob['data'].confDetails.SparkConfig);
      sc.forEach(ct => {
        this.confDataJob['data'].confDetails.SparkConfig[ct]['driverCpu'] = this.createConfigurationFormJob.value['cpu_driver_' + ct + '_S'].toString();
        this.confDataJob['data'].confDetails.SparkConfig[ct]['driverMemory'] = this.createConfigurationFormJob.value['memory_driver_' + ct + '_S'].toString();
        this.confDataJob['data'].confDetails.SparkConfig[ct]['executorCpu'] = parseFloat(this.createConfigurationFormJob.value['cpu_executor_' + ct + '_S']);
        this.confDataJob['data'].confDetails.SparkConfig[ct]['executorMemory'] = this.createConfigurationFormJob.value['memory_executor_' + ct + '_S'].toString();
        this.confDataJob['data'].confDetails.SparkConfig[ct]['numExecutors'] = parseFloat(this.createConfigurationFormJob.value['instances_executor_' + ct + '_S']);
      })
      this.progressFlagJob = true;
      this.defaultComponentConfService.updateDefaultconfiguration(this.confDataJob['data']).subscribe(
        data => {
          if (data.success) {
            this.snackbar.open(data.message, '', { type: 'success' });
            this.progressFlagJob = false;
          }
        },
        error => {
          this.snackbar.open(error.message, '', { type: 'error' });
          this.progressFlagJob = false;
        }
      );
    }
  }

  saveConfiguration() {
    if (this.createConfigurationForm.touched) {
      const cp = Object.keys(this.confData['data'].confDetails);
      cp.forEach(ct => {
        const cType = Object.keys(this.confData['data'].confDetails[ct]);
        cType.forEach(cc => {
          const cr = Object.keys(this.confData['data'].confDetails[ct][cc]);
          cr.forEach(cs => {
            switch (cs) {
              case 'spark':
                this.confData['data'].confDetails[ct][cc][cs]['driver']['core'] = parseFloat(this.createConfigurationForm.value['core_driver_' + ct + '_' + cc + '_S']);
                this.confData['data'].confDetails[ct][cc][cs]['driver']['memory'] = this.createConfigurationForm.value['memory_driver_' + ct + '_' + cc + '_S'] + 'm';
                this.confData['data'].confDetails[ct][cc][cs]['driver']['corelimit'] = this.createConfigurationForm.value['corelimit_driver_' + ct + '_' + cc + '_S'] + 'm';
                this.confData['data'].confDetails[ct][cc][cs]['executor']['core'] = parseFloat(this.createConfigurationForm.value['core_executor_' + ct + '_' + cc + '_S']);
                this.confData['data'].confDetails[ct][cc][cs]['executor']['memory'] = this.createConfigurationForm.value['memory_executor_' + ct + '_' + cc + '_S'] + 'm';
                this.confData['data'].confDetails[ct][cc][cs]['executor']['instances'] = parseFloat(this.createConfigurationForm.value['instances_executor_' + ct + '_' + cc + '_S']);
                this.confData['data'].confDetails[ct][cc][cs]['executor']['maxInstances'] = parseFloat(this.createConfigurationForm.value['maxInstances_executor_' + ct + '_' + cc + '_S']);
                break;
              case 'nonspark':
                this.confData['data'].confDetails[ct][cc][cs]['limit']['cpu'] = this.createConfigurationForm.value['cpu_limit_' + ct + '_' + cc + '_NS'] + 'm';
                this.confData['data'].confDetails[ct][cc][cs]['limit']['memory'] = this.createConfigurationForm.value['memory_limit_' + ct + '_' + cc + '_NS'] + 'Mi';
                this.confData['data'].confDetails[ct][cc][cs]['limit']['maxInstances'] = parseInt(this.createConfigurationForm.value['maxInstances_limit_' + ct + '_' + cc + '_NS']);
                this.confData['data'].confDetails[ct][cc][cs]['request']['cpu'] = this.createConfigurationForm.value['cpu_request_' + ct + '_' + cc + '_NS'] + 'm';
                this.confData['data'].confDetails[ct][cc][cs]['request']['instances'] = parseInt(this.createConfigurationForm.value['instances_request_' + ct + '_' + cc + '_NS']);
                this.confData['data'].confDetails[ct][cc][cs]['request']['memory'] = this.createConfigurationForm.value['memory_request_' + ct + '_' + cc + '_NS'] + 'Mi';
                break;
            }
          })
        })
      });
      this.progressFlag = true;
      this.defaultComponentConfService.updateDefaultconfiguration(this.confData['data']).subscribe(
        data => {
          if (data.success) {
            this.snackbar.open(data.message, '', { type: 'success' });
            this.progressFlag = false;
          }
        },
        error => {
          this.snackbar.open(error.message, '', { type: 'error' });
          this.progressFlag = false;
        }
      );
    }
  }

  checkNumeric(ev) {
    const specialKeys: Array<number> = [46, 8, 9, 27, 13, 110, 35, 36, 37, 39];
    if ((
      (specialKeys.indexOf(ev.which) > -1 && ev.shiftKey === false) ||
      // to allow backspace, enter, escape, arrows
      (ev.which === 65 && ev.ctrlKey === true) ||
      // Allow: Ctrl+C
      (ev.which === 67 && ev.ctrlKey === true) ||
      // Allow: Ctrl+X
      (ev.which === 88 && ev.ctrlKey === true))) {
      return;
    } else if (// to allow numbers
      (ev.which >= 48 && ev.which <= 57) ||
      // to allow numpad number
      (ev.which >= 96 && ev.which <= 105) ||
      (ev.which === 190)) { } else {
      event.preventDefault();
    }

  }

}
