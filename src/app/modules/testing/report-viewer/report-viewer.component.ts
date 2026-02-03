import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FailureReportViewer } from '../testing.component';

@Component({
  selector: 'app-report-viewer',
  templateUrl: './report-viewer.component.html',
  styleUrls: ['./report-viewer.component.css']
})
export class ReportViewerComponent implements OnInit {
  reportData: any[] = []
  constructor(
    public dialogRef?: MatDialogRef<ReportViewerComponent>,
    public dialog?: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data?: any
  ) {
    this.reportData = data.data
  }

  ngOnInit(): void {

  }
  onNoClick() {
    this.dialogRef.close()
  }

  openFailureReport(report, ind) {
    const dialogRef = this.dialog.open(FailureReportViewer, {
      width: '700px',
      height: '92%',
      data: {
        expectedOutput: report.outputData,
        actualOutput: report.actualOutputData,
        testname: report.testDescription[ind].testName,
        failReason: report.testDescription[ind].failureReason
      },
      autoFocus: false
    });
  }


}
