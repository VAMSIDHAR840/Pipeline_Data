import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { PipelineAlertsService } from '../../../../../modules/service/pipeline-alerts.service';
import { EditorService } from '../../editor.service';

@Component({
  selector: 'app-alert-history',
  templateUrl: './alert-history.component.html',
  styleUrls: ['./alert-history.component.css']
})
export class AlertHistoryComponent implements OnInit {

  historys: any[];
  originalHistoryList: any[] = [];
  components: any[];
  loader: boolean = false;
  expandAll: boolean = false;

  constructor(
    private pipelineAlertsService: PipelineAlertsService,
    private editorService: EditorService,
    public dialogRef: MatDialogRef<AlertHistoryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  onLandingPage(){
    this.getPipelineHistory();
    if (!this.data.component) {
      this.editorService.getAllComponentIcons().subscribe(
        (result) => {
          if (result && result.hasOwnProperty("success") && result.success) {
            this.components = result.data;
          }
        },
      );
    }
  }

  ngOnInit(): void {
    this.onLandingPage()
  }

  failureRefresh(){
    this.onLandingPage()
  }

  toggleExpandAll(value: boolean) {
    this.expandAll = value;
  }

  searchValueChange(event) {
    if(event !== '') {
      this.historys = this.originalHistoryList.filter(history => (
        JSON.stringify(history).toLowerCase().includes(event.toLowerCase())
      ));
    } else {
      this.historys = [...this.originalHistoryList];
    }
  }

  getPipelineHistory() {
    this.loader = true
    this.historys = [];
    if (this.data.component) {
      this.pipelineAlertsService.pipelineComponentHistory(this.data?.component?.type?.componentInstanceId).subscribe(result => {
        const component = [this.data?.component?.type?.componentInstanceId, this.data?.component?.properties?.title]
        this.historys = [[component]];
        this.historys[0].push(result?.data);
        this.originalHistoryList = [...this.historys];
        this.loader = false;
      }, err => {
        this.loader = false;
      })
    } else {
      this.pipelineAlertsService.pipelineHistory(this.data.pipelineId).subscribe(result => {
        if (result.success) {
          this.historys = result.data;
          this.historys.map(h => { h.histories.componentId = h.component[0].componentId});
          this.originalHistoryList = [...this.historys];
        }
        this.loader = false
      }, err => {
        this.loader = false
      })
    }
  }

  closeAlertPanel() {
    this.dialogRef.close();
  }

}
