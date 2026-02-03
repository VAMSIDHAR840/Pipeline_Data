import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { Router } from "@angular/router";

@Component({
  selector: "app-chart-dialog",
  templateUrl: "./chart-dialog.component.html",
  styleUrls: ["./chart-dialog.component.css"],
})
export class ChartDialogComponent implements AfterViewInit {
  displayGraph: boolean = false;

  constructor(
    private router: Router,
    @Inject(MAT_DIALOG_DATA) public data,
    public dialogRef: MatDialogRef<ChartDialogComponent>
  ) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.displayGraph = true;
    }, 500);
  }

  closeDialog() {
    this.dialogRef.close();
  }

  gotoFailurePage(instanceId: string){
    this.dialogRef.close();
    this.router.navigateByUrl(`${"/failure"}?id=${this.data.pipelineId}&instanceId=${instanceId}`);
  }
}
