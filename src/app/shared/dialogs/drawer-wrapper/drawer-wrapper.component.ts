import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: "app-drawer-wrapper",
  templateUrl: "./drawer-wrapper.component.html",
  styleUrls: ["./drawer-wrapper.component.css"],
})
export class DrawerWrapper implements OnInit {
  isRefreshRequired: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DrawerWrapper>
  ) { }

  ngOnInit(): void { }

  closeDrawer() {
    this.dialogRef.close(this.isRefreshRequired);
  }

  closeAction(event) {
    if (event.action) this.closeDrawer()
  }
}
