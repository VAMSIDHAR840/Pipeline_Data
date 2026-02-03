import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { JobsService } from '../../../../../modules/service/jobs.service';

@Component({
  selector: 'app-job-configuration-form',
  templateUrl: './job-configuration-form.component.html',
  styleUrls: ['./job-configuration-form.component.css']
})
export class JobConfigurationFormComponent implements OnInit {
  configDetails: FormGroup;
  defaultDokerConfig: any
  loader: boolean = false
  constructor(private fb: FormBuilder, private jobservice: JobsService) { }

  ngOnInit(): void {
    this.getDefaultConfig()
  }

  get dockerConfig(): FormGroup {
    return this.configDetails.get('dockerConfig') as FormGroup;
  }


  initializeForm(): void {
  this.configDetails = this.fb.group({
    dockerConfig: this.fb.group({
      confType: ['low', [Validators.required]],
      cpuLimit: ['', [Validators.required, Validators.min(100)]],
      cpuRequest: ['', [Validators.required, Validators.min(100)]],
      instances: ['', [Validators.required, Validators.min(1)]],
      memoryLimit: ['', [Validators.required, Validators.min(250)]],
      memoryRequest: ['', [Validators.required, Validators.min(250)]]
    })
  });
  this.setDockerConfig('low');
}


  notifyChange(event: any) {
  }

  keyUpInput(controlName: string) {
    const control = this.configDetails.get(`dockerConfig.${controlName}`);
  }

  getDefaultConfig() {
    this.loader = true
    this.jobservice.getDefaultConfig().subscribe(result => {
      if (result.success && result.hasOwnProperty('data')) {
        this.defaultDokerConfig = result.data.confDetails.DockerConfig
        this.loader = false
        this.initializeForm()
        const sizKeys = Object.keys(this.defaultDokerConfig);
        for (const keys of sizKeys) {
          const dokerKeys = Object.keys(this.defaultDokerConfig[keys]);
          dokerKeys.forEach(k => {
            if (typeof this.defaultDokerConfig[keys][k] === 'string') {
              this.defaultDokerConfig[keys][k] = this.defaultDokerConfig[keys][k].replace(/[^0-9]/g, "")
            }
          })
        }
      }
    }, err => {
      this.loader = false
    })
  }

  setDockerConfig(type: string) {
  if (type && this.defaultDokerConfig?.[type]) {
    this.dockerConfig.patchValue(this.defaultDokerConfig[type]);
    this.keyUpInput('memoryLimit');
    this.keyUpInput('cpuLimit');
  }
}

}
