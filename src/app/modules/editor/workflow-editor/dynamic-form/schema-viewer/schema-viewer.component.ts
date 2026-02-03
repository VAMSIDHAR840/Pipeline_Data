import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-schema-viewer',
  templateUrl: './schema-viewer.component.html',
  styleUrls: ['./schema-viewer.component.css']
})
export class SchemaViewerComponent {

  constructor(
    public dialogRef: MatDialogRef<SchemaViewerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  downloadSchema(): void {
    const isIE = /*@cc_on!@*/false || !!(<any>document).documentMode;
    if (isIE) {
        let blob = new Blob([JSON.stringify(this.data.schema)], { type: "application/json" });
        FileSaver.saveAs(blob, this.data.fileName);
    }
    else {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.data.schema));
        const dlAnchorElem = document.createElement('a');
        dlAnchorElem.setAttribute("href", dataStr);
        dlAnchorElem.setAttribute("download", this.data.fileName);
        dlAnchorElem.click();
        dlAnchorElem.remove();
    }
  }
}
