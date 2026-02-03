import { ChangeDetectorRef, Component, ElementRef, HostListener, Input, OnChanges, OnInit, ViewChild } from '@angular/core';
import { CsvService } from 'angular2-json2csv';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { EditorService } from '../editor.service';
import * as _ from "lodash";
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { DownloadTableComponent } from '../../../../shared/dialogs/download-table/download-table.component';
import { MatSort } from '@angular/material/sort';
import { FormControl, Validators } from '@angular/forms';
import { MatMenuTrigger } from '@angular/material/menu';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-event-preview',
  templateUrl: './event-preview.component.html',
  styleUrls: ['./event-preview.component.css'],
  providers: [CsvService]
})
export class EventPreviewComponent implements OnChanges, OnInit {
  @Input('data') data: any;
  displayedColumns: string[];
  arrayValues: string[];
  dataSource: MatTableDataSource<any>;
  datatable: Array<any> = [];
  isTableData: boolean;
  matColWidth: string;
  enableLoader: boolean = false;
  resizing: boolean = false;
  startX: number = 0;
  startWidth: number = 0;
  minWidth: number = 70;
  currentTh: HTMLElement | null = null;
  currentIndex: number = 0;
  isClicked: boolean = false
  fetchOptions: { key: string, value: string }[] = [{ key: 'pipelineAllData.matOption.latest', value: 'latest' }, { key: 'pipelineAllData.matOption.beginning', value: 'beginning' }, { key: 'pipelineAllData.matOption.timestamp', value: 'timestamp' }]
  fetchOption: string = 'latest';
  minValue = null;
  highValue = null;
  startDate = new FormControl(this.getPreviousDay(), Validators.required);
  endDate = new FormControl(new Date(), Validators.required);
  currentTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  expandedRows: { [key: string]: boolean } = {};
  expandedarrayRows: { [key: string]: boolean } = {};
  @ViewChild('tableElement', { static: true }) tableElement: ElementRef;
  @ViewChild('matMenu') matMenu: MatMenuTrigger;
  sorting: any;
  classPrimary: string = "biz-btn-primary"
  @ViewChild(MatSort, { static: false }) set content(sort: MatSort) {
    if (this.dataSource) {
      this.dataSource.sort = sort;
    }
    this.sorting = sort;
  }
  constructor(
    private editorService: EditorService,
    public snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService,
    private dialog: MatDialog) {
  }

  getPreviousDay(): Date {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay;
  }

  lastTime(minutes: number) {
    this.endDate.setValue(new Date());
    const milliseconds = minutes * 60 * 1000;
    const oneMinuteAgo = new Date(new Date().getTime() - milliseconds);
    this.startDate.setValue(oneMinuteAgo);
  }

  onDateChange(event) {
    if (event.value) {
      const lastHour = event.value.setHours(23, 59, 0, 0)
      this.endDate.setValue(new Date(lastHour));
    }
  }

  applyDateRange() {
    this.minValue = new Date(this.startDate.value).getTime();
    this.highValue = new Date(this.endDate.value).getTime();
    this.matMenu.closeMenu()
    this.refreshData();
  }

  ngOnInit(): void {
    this.startWidth = 0
    this.currentIndex = 0
    this.refreshData()
  }

  ngOnChanges() {
    this.fetchOption = 'latest'
    this.datatable = [];
    this.startWidth = 0
    this.currentIndex = 0
    this.resizing = false
    this.startX = 0
    this.minWidth = 0
    this.currentTh = null
  }

  fetchOptionChange() {
    if (this.fetchOption === 'timestamp') {
      setTimeout(() => {
        this.matMenu.openMenu();
      }, 100);
    } else {
      this.refreshData();
    }
  }

  copyData() {
    const data = this.datatable;
    let copyData = null;
    if (this.isTableData) {
      copyData = JSON.stringify(data);
    } else {
      copyData = data;
    }
    navigator.clipboard.writeText(copyData)
      .then(res =>
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.copied_data`), '', {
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

  loadData() {
    this.enableLoader = true;
    this.datatable = [];
    this.editorService.getPreviewData(this.data['eventInfo']['eventName'], this.fetchOption).subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.data['data'] = result.data;
          this.enableLoader = false;
          this.insertData();
        }
      },
      error => {
        this.enableLoader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    );
  }

  downloadData(type) {
    if (this.isTableData) {
      const data = {
        title: 'Download data',
        tableData: JSON.stringify(this.datatable),
        isTableData: this.isTableData,
        pipelineName: this.data.pipelineName,
        type
      }
      this.dialog.open(DownloadTableComponent, {
        data,
        width: '500px',
      });
    }
    else {
      const jsonData = []
      this.arrayValues.forEach(item => jsonData.push(JSON.parse(item)))
      let jsonContent = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(jsonData));
      let link = document.createElement('a');
      link.setAttribute('href', jsonContent);
      link.setAttribute('style', 'display:none');
      link.setAttribute('download', this.data.pipelineName + '.json');
      document.body.appendChild(link);
      link.click();
    }
  }

  refreshData() {
    this.enableLoader = true;
    this.datatable = [];
    const timeRange = { start: this.minValue, end: this.highValue }
    this.editorService.getPreviewData(this.data['eventInfo']['eventName'], this.fetchOption, timeRange).subscribe(result => {
      this.data.data = result.data;
      this.insertData();
      this.enableLoader = false;
    }, error => {
      this.enableLoader = false;
    });
  }

  insertData() {
    let keyFlag = true;
    this.datatable = [];
    if (!this.isJson(this.data.data[0])) {
      this.arrayValues = this.data.data;
      this.isTableData = false;
      this.datatable = this.data.data;
    } else {
      this.data.data.forEach(data => {
        if (!_.isEqual(Object.keys(JSON.parse(data)), Object.keys(JSON.parse(this.data.data[0])))) {
          keyFlag = false;
        }
      })
      if (!keyFlag) {
        this.arrayValues = this.data.data;
        this.isTableData = false;
        this.datatable = this.data.data;
      } else {
        this.displayedColumns = Object.keys(JSON.parse(this.data.data[0]));
        this.data.data.forEach(pdata => {
          this.datatable.push(JSON.parse(pdata));
        });
        const width = this.tableElement?.nativeElement?.clientWidth < this.displayedColumns.length * 100
        this.matColWidth = this.displayedColumns.length > 6 && width ? (this.displayedColumns.length * 100 + 'px') : '100%';
        this.dataSource = new MatTableDataSource(this.datatable);
        if (this.sorting) {
          this.dataSource.sort = this.sorting;
        }
        this.isTableData = true;
      }
    }
  }

  hasObjectType(obj) {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && this.hasObjectType(obj[key])) {
        return true;
      }
      if (key === 'obj_desc' && obj[key] === 'tail_warning_light') {
        return true;
      }
    }
    return false;
  }

  isNumber(value: any): boolean {
    return !isNaN(value);
  }

  isJson(str) {
    try {
      JSON.parse(str);
    } catch (e) {
      return false;
    }
    return true;
  }

  determineIcon(data: any): any {
    if (data instanceof Date) {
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

  isArray(element: any): boolean {
    return Array.isArray(element);
  }

  isObject(element: any): boolean {
    return element && typeof element === 'object' && !Array.isArray(element);
  }

  toggleExpand(rowIndex: number, colIndex: number): void {
    const key = `${rowIndex}_${colIndex}`;
    this.expandedRows[key] = !this.expandedRows[key];
  }

  arrayExpand(rowIndex: number, colIndex: number, index: number) {
    const key = `${rowIndex}_${colIndex}_${index}`;
    this.expandedarrayRows[key] = !this.expandedarrayRows[key];
  }

}
