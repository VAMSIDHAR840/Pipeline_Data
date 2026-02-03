import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CsvService } from 'angular2-json2csv';
import * as XLSX from 'xlsx';


@Component({
  selector: 'app-download-table',
  templateUrl: './download-table.component.html',
  styleUrls: ['./download-table.component.css'],
  providers: [CsvService]
})
export class DownloadTableComponent {
  keys = []
  keyList: string
  allComplete: boolean = true;
  tableData: string
  tableDataList: any[] = []
  constructor(
    private csvService: CsvService,
    public dialogRef: MatDialogRef<DownloadTableComponent>,
    @Inject(MAT_DIALOG_DATA) public data) {
    this.tableData = this.data.tableData
    this.tableDataList = JSON.parse(this.data.tableData)
    this.keys = Object.keys(this.tableDataList[0]);
    this.keys = this.keys.map((item) => {
      return { key: item, selected: false };
    });
    this.setAll(this.allComplete)
  }

  updateAllComplete() {
    this.allComplete = this.keys != null && this.keys.every(t => t.selected);
  }

  someComplete(): boolean {
    if (this.keys == null) {
      return false;
    }
    return this.keys.filter(t => t.selected).length > 0 && !this.allComplete;
  }

  setAll(selected: boolean) {
    this.allComplete = selected;
    if (this.keys == null) {
      return;
    }
    this.keys.forEach(t => (t.selected = selected));
  }

  applyFilter(filterValue) {
    this.keys = JSON.parse(this.keyList);
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase()
    this.keys = this.keys.filter(list => {
      return list.key.toLowerCase().includes(filterValue)
    })
  }

  download() {
    for (let key of this.keys) {
      if (!key.selected) {
        this.tableDataList.forEach(data => delete data[key.key])
      } else {
        for (let data of this.tableDataList) {
          if (typeof data[key.key] === 'object' && this.data.type !== "json") { data[key.key] = JSON.stringify(data[key.key]) }
        }
      }
    }
    if (this.data.type === "json") {
      this.downloadAsJSON(this.tableDataList);
    } else if (this.data.type === "excel") {
      this.downloadAsExcel(this.tableDataList, this.data.pipelineName);
    } else {
      this.csvService.download(this.tableDataList, this.data.pipelineName);
    }
    this.dialogRef.close();
  }

  downloadAsExcel(jsonData: any[], fileName: string): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(jsonData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, fileName + '.xlsx');
  }

  downloadAsJSON(data) {
    let jsonContent = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data));
    let link = document.createElement('a');
    link.setAttribute('href', jsonContent);
    link.setAttribute('style', 'display:none');
    link.setAttribute('download', this.data.pipelineName + '.json');
    document.body.appendChild(link);
    link.click();
  }

}