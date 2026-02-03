import { Component, HostListener, Input, OnChanges, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { JobsService } from '../../../../../../app/modules/service/jobs.service';
import * as _ from "lodash";
import { CsvService } from 'angular2-json2csv';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBarService } from '../../../../../../app/core/helper/snack-bar.service';
import { MatDialog } from '@angular/material/dialog';
import { DownloadTableComponent } from '../../../../../shared/dialogs/download-table/download-table.component';
import * as moment from 'moment';
import { MatSort } from '@angular/material/sort';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-preview-data',
  templateUrl: './preview-data.component.html',
  styleUrls: ['./preview-data.component.css'],
  providers: [CsvService]
})
export class PreviewDataComponent implements OnChanges,OnInit {
  @Input('selectedTask') task: any;
  @Input('jobId') job: any;
  enableLoader: boolean = false;
  previewData: Array<any> = [];
  arrayValues: string[];
  tableData: any[] = [];
  displayedColumns: string[];
  dataSource: MatTableDataSource<any>;
  matColWidth: string;
  isTableData: boolean;
  sorting: any;
  resizing: boolean = false;
  startX: number = 0;
  startWidth: number = 0;
  minWidth: number = 70;
  currentTh: HTMLElement | null = null;
  currentIndex: number = 0;
  expandedRows: { [key: string]: boolean } = {};
  classPrimary : string = "biz-btn-primary"
  @ViewChild(MatSort, { static: false }) set content(sort: MatSort) {
    if (this.dataSource) {
      this.dataSource.sort = sort;
    }
    this.sorting = sort;
  }
  constructor(
    private jobService: JobsService,
    private csvService: CsvService,
    private snackBarService: SnackBarService,
    private dialog: MatDialog,
    private TranslatePipeService:TranslatePipeService
  ) { }

  ngOnInit(): void {
  }

  ngOnChanges() {
    // this.refreshData()
    this.startWidth = 0
    this.currentIndex = 0
    this.resizing = false
    this.startX = 0
    this.minWidth = 0
    this.currentTh = null
  }

  ngOnDestroy(): void {
    this.startWidth = 0
    this.currentIndex = 0
    this.resizing = false
    this.startX = 0
    this.minWidth = 0
    this.currentTh = null
  }

  refreshData() {
    this.previewData = [];
    this.enableLoader = true;
    const jobData = {
      jobId: this.job.jobId,
      taskInstanceId: this.task.taskInstanceId
    }
    this.jobService.previewDataJob(jobData).subscribe(result => {
      if (result.success && result.data) {
        this.previewData = result.data
        this.insertData();
        this.enableLoader = false;
      } else {
        this.enableLoader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
          type: 'error'
        });
      }
    }, error => {
      this.enableLoader = false;
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
        type: 'error'
      });
    });
  }

  downloadCSV() {
    if (this.isTableData) {
      this.csvService.download(this.tableData, this.job.jobDefinition.name);
    } else {
      let jsonContent = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.tableData));
      let link = document.createElement('a');
      link.setAttribute('href', jsonContent);
      link.setAttribute('style', 'display:none');
      link.setAttribute('download', this.job.jobDefinition.name + '.json');
      document.body.appendChild(link);
      link.click();
    }
  }

  insertData() {
    let keyFlag = true;
    this.tableData = [];
    if (!this.isJson(this.previewData[0])) {
      this.arrayValues = this.previewData;
      this.isTableData = false;
    } else {
      this.previewData.forEach(data => {
        if (!_.isEqual(Object.keys(JSON.parse(data)), Object.keys(JSON.parse(this.previewData[0])))) {
          keyFlag = false;
        }
      })
      if (!keyFlag) {
        this.arrayValues = this.previewData;
        this.isTableData = false;
      } else {
        this.displayedColumns = Object.keys(JSON.parse(this.previewData[0]));
        this.previewData.forEach(pdata => {
          this.tableData.push(JSON.parse(pdata));
        });
        this.matColWidth = this.displayedColumns.length > 6 ? (this.displayedColumns.length * 100 + 'px') : '100%';
        this.dataSource = new MatTableDataSource(this.tableData);
        if (this.sorting) {
          this.dataSource.sort = this.sorting
        }
        this.isTableData = true;
      }
    }
  }
  isJson(str) {
    try {
      JSON.parse(str);
    } catch (e) {
      return false;
    }
    return true;
  }

  downloadData(type) {
    if (this.isTableData) {
      const data = {
        title: 'Download data',
        tableData: JSON.stringify(this.tableData),
        isTableData: this.isTableData,
        pipelineName: this.job?.jobDefinition?.name,
        type
      }
      this.dialog.open(DownloadTableComponent, {
        data,
        width: '500px',
      });
    }
    else {
      let jsonContent = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.tableData));
      let link = document.createElement('a');
      link.setAttribute('href', jsonContent);
      link.setAttribute('style', 'display:none');
      link.setAttribute('download', this.job?.jobDefinition?.name + '.json');
      document.body.appendChild(link);
      link.click();
    }
  }

  copyData() {
    const data = this.tableData;
    let copyData = null;
    if (this.isTableData) {
      copyData = JSON.stringify(data);
    } else {
      copyData = data;
    }
    navigator.clipboard.writeText(copyData)
      .then(res =>
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.copied_data`) , '', {
          type: 'success'
        })
      )
      .catch(err =>
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        })
      )
  }

  determineIcon(data: any): any {
    if ( typeof data !== 'string' && data instanceof Date) {
      if (data.getHours() !== 0 || data.getMinutes() !== 0 || data.getSeconds() !== 0 || data.getMilliseconds() !== 0) {
        return 'datetime';
      } else {
        return 'date';
      }
    }
    if (typeof data === 'number') {
      if (data % 1 !== 0) {
        return 'double';
      } else {
        return 'number';
      }
    }
    if (typeof data === 'boolean') {
      return 'boolean';
    }
    if (typeof data === 'object' || Array.isArray(data)) {
      return 'object';
    }
    return 'string';
  }

  onMouseDown(event: MouseEvent, index: number): void {
    this.resizing = true;
    this.startX = event.clientX;
    this.currentIndex = index;
    this.currentTh = (event.target as HTMLElement).parentElement as HTMLElement;
    this.startWidth = this.currentTh.offsetWidth;
    this.minWidth = this.startWidth < 70 ? 70 : this.startWidth;
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.resizing && this.currentTh !== null) {
      const newWidth = this.startWidth + (event.clientX - this.startX);
      if (newWidth >= 70) {
        this.currentTh.style.width = `${newWidth}px`;
        const thElements = document.querySelectorAll(`th:nth-child(${this.currentIndex + 1})`);
        thElements.forEach((th: HTMLElement) => {
          th.style.width = `${newWidth}px`;
        });
        const tdDataElements = document.querySelectorAll(`td:nth-child(${this.currentIndex + 1}) .td_data`);
        tdDataElements.forEach((tdData: HTMLElement) => {
          tdData.style.width = `${newWidth}px`;
          if (tdData.style.maxWidth) {
            tdData.style.maxWidth = 'none';
          }
        });
      }
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.resizing = false;
    this.currentTh = null;
    this.currentIndex = 0;
  }
 
  isObject(element: any): boolean {
    return element && (typeof element === 'object' || Array.isArray(element));
  }

  toggleExpand(rowIndex: number, colIndex: number): void {
    const key = `${rowIndex}_${colIndex}`;
    this.expandedRows[key] = !this.expandedRows[key];
  }

  getObjectKeys(obj: any): string[] {
    return Object.keys(obj);
  }

  getKeyValuePairs(element: any): { key: string, value: any }[] {
    if (Array.isArray(element)) {
      return element.map(obj => {
        const keys = this.getObjectKeys(obj);
        return keys.map(key => ({ key: key, value: obj[key] }))
      }).flat()
    } else if (typeof element === 'object') {
      return this.getObjectKeys(element).map(key => ({ key, value: element[key] }));
    } else {
      return []
    }
  }

}