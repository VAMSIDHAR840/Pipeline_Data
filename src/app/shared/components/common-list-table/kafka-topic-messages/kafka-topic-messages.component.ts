import { Component, OnInit } from '@angular/core';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-kafka-topic-messages',
  templateUrl: './kafka-topic-messages.component.html',
  styleUrls: ['./kafka-topic-messages.component.css']
})
export class KafkaTopicMessagesComponent implements OnInit {
  queryData: string = '';
   classPrimary : string = "biz-btn-primary"
  options = {
    mode: 'application/json',
    indentUnit: 2,
    readOnly: true,
    indentWithTabs: true,
    inputStyle: 'textarea',
    smartIndent: true,
    lineNumbers: true,
    lineWrapping: true,
    foldGutter: true,
    autoCloseBrackets: true,
    matchBrackets: true,
    lint: false,
    extraKeys: { 'Ctrl-Space': 'autocomplete', 'Ctrl-/': 'toggleComment' },
    gutters: ['gutter', 'CodeMirror-linenumbers', 'CodeMirror-foldgutter', 'CodeMirror-lint-markers']
  }

  constructor(private snackbarservice: SnackBarService,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
  }

  setQueryData(data) {
    if (data.message) {
      const message = JSON.parse(data.message);
      this.queryData = JSON.stringify(message, null, 2);
    }
  }

  copyData() {
    navigator.clipboard.writeText(this.queryData)
      .then(res => this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.copied_data`), '', { type: 'success' }))
      .catch(err => this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.failed_to_copy`), 'Try Again!', { type: 'error' }))
  }
}