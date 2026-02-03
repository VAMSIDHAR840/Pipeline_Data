import { Component, OnInit } from '@angular/core';
@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  selectedPath: any
  navigatorLan: string = ''
  routerArr = [
    { path: '/settings/config/logger', title: 'pipelineAllData.SettingsComponent.logger' },
    { path: '/settings/config/compConf', title: 'pipelineAllData.SettingsComponent.default_Configuration' },
    { path: '/settings/config/podStatus', title: 'pipelineAllData.SettingsComponent.system_Component_Status' },
    { path: '/settings/config/dbSync', title: 'pipelineAllData.SettingsComponent.data_Sync' },
    { path: '/settings/config/jobBaseInfo', title: 'pipelineAllData.SettingsComponent.job_BaseInfo' },
    { path: '/settings/config/list-component', title: 'pipelineAllData.SettingsComponent.list_Components' },
  ]

  constructor() {
    this.resetSessionStorage();
  }
  ngOnInit() {
    this.navigatorLan = navigator.language
  }
  resetSessionStorage() {
    sessionStorage.removeItem('com.pipeline');
    sessionStorage.removeItem('currentPipeline');
    sessionStorage.removeItem('ui.flowchart');
    sessionStorage.removeItem('ui.event');
    sessionStorage.removeItem('currentJob');
    sessionStorage.removeItem('com.job');
    sessionStorage.removeItem('currentComponent');
    sessionStorage.removeItem('currentTask');
  }
}
