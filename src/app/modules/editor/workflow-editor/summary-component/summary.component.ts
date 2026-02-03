import { Component, Input, OnChanges, OnInit } from "@angular/core";

@Component({
  selector: "app-summary-component",
  templateUrl: "./summary.component.html",
  styleUrls: ["./summary.component.css"],
})
export class SummaryComponent implements OnInit, OnChanges {
  @Input("component") component;
  @Input("properties") properties;
  @Input("isEditable") isEditable: boolean = false;
  @Input("showAll") showAll: boolean = false;

  constructor() { }

  ngOnInit(): void {
    this.component['editables'] = {
      script: true,
      query: true
    };
  }

  ngOnChanges(): void { }

  toggleEditKey(key) {
    this.component['editables'][key] = this.component['editables'][key] ? false : true;
  }
}
