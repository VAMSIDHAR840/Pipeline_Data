import { Component, Input, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { CsvService } from 'angular2-json2csv';
import { SnackBarService } from '../../../../../../app/core/helper/snack-bar.service';
import { JobsService } from '../../../../../../app/modules/service/jobs.service';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-preview-schema',
  templateUrl: './preview-schema.component.html',
  styleUrls: ['./preview-schema.component.css'],
  providers: [CsvService]
})
export class PreviewSchemaComponent implements OnInit {
  @Input('selectedTask') task: any;
  @Input('jobId') job: any;
  schemaData: any;
  enableLoader: boolean = false;
  previewData: Array<any> = [];
  tableData: any[] = [];
  displayedColumns: string[];
  dataSource: MatTableDataSource<any>;
  matColWidth: string;
  isTableData: boolean = false;
  constructor(
    private jobService: JobsService,
    private csvService: CsvService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService
  ) { }

  ngOnInit(): void {
    // this.refreshData()
  }

  refreshSchema() {
    this.tableData = [];
    this.enableLoader = true;
    this.isTableData = false;
    const jobData = {
      jobId: this.job.jobId,
      taskInstanceId: this.task.taskInstanceId
    }
    this.jobService.previewSchemaJob(jobData).subscribe(result => {
      if (result.data) {
        const data = JSON.parse(result.data)
        this.schemaData = data;
        this.displayedColumns = Object.keys(data.fields[0]);
        this.tableData = data.fields;
        this.matColWidth = this.displayedColumns.length > 6 ? (this.displayedColumns.length * 100 + 'px') : '100%';
        this.dataSource = new MatTableDataSource(this.tableData);
        this.isTableData = true;
      }
      this.enableLoader = false;
    }, error => {
      this.enableLoader = false;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
        type: 'error'
      });
    });
  }

  downloadJSON() {
    let jsonContent = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.schemaData));
    let link = document.createElement('a');
    link.setAttribute('href', jsonContent);
    link.setAttribute('style', 'display:none');
    link.setAttribute('download', this.job.jobDefinition.name + '.json');
    document.body.appendChild(link);
    link.click();
  }
}
