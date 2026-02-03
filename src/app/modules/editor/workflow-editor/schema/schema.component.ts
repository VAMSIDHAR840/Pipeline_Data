import { CdkTextareaAutosize } from "@angular/cdk/text-field";
import {
  Component,
  Input,
  NgZone,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { take } from "rxjs";
import { SnackBarService } from "../../../../core/helper/snack-bar.service";
import { SchemaService } from "../../../service/schema.service";

@Component({
  selector: "app-schema",
  templateUrl: "./schema.component.html",
  styleUrls: ["./schema.component.css"],
})
export class SchemaComponent implements OnChanges {
  @ViewChild('autosize', { static: false }) autosize: CdkTextareaAutosize;
  @Input("data") eventData;
  schema = null;
  loader: boolean = false;
  isDownloadable: boolean = false;
  classPrimary : string = "biz-btn-primary"

  constructor(
    private _schemaService: SchemaService,
    private _snackBarService: SnackBarService,
    private _ngZone: NgZone
  ) { }

  triggerResize() {
    this._ngZone.onStable.pipe(take(1))
      .subscribe(() => this.autosize.resizeToFitContent(true));
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.getSchema();
  }

  getSchema() {
    this.loader = true;
    this._schemaService
      .getSchema(this.eventData.eventInfo.eventName)
      .subscribe((result) => {
        if (result.success) {
          this.isDownloadable = true;
          this.schema = result.data;
        } else {
          this._snackBarService.open(
            "Something went wrong",
            "Please try again",
            {
              type: "error",
            }
          );
        }
        this.loader = false;
      });
  }

  downloadJson() {
    const anchorElement = document.createElement("a");
    anchorElement.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + this.schema
    );
    anchorElement.setAttribute("download", "Schema.json");
    anchorElement.style.display = "none";
    document.body.appendChild(anchorElement);
    anchorElement.click();
    document.body.removeChild(anchorElement);
  }
}
