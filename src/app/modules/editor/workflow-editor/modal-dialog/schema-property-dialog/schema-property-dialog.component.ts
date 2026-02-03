import { Component, Inject, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CodemirrorComponent } from '@ctrl/ngx-codemirror';
import { schemaTypes, sampleSchema, sampleSchemaData } from './schema'
@Component({
  selector: 'app-schema-property-dialog',
  templateUrl: './schema-property-dialog.component.html',
  styleUrls: ['./schema-property-dialog.component.css']
})
export class SchemaPropertyDialogComponent implements OnInit {
  schemaProperty = [];
  sampleSchema = JSON.stringify(sampleSchema, null, 1);
  sampleSchemaData = JSON.stringify(sampleSchemaData, null, 1);
  options = {
    mode: 'application/ld+json',
    indentUnit: 2,
    readOnly: true,
    indentWithTabs: true,
    inputStyle: 'textarea',
    smartIndent: true,
    lineNumbers: true,
    lineWrapping: true,
    foldGutter: true,
    autoCloseBrackets: true,
    matchBrackets: true,
    lint: false,
    extraKeys: { 'Ctrl-Space': 'autocomplete', 'Ctrl-/': 'toggleComment' },
    gutters: ['gutter', 'CodeMirror-linenumbers', 'CodeMirror-foldgutter', 'CodeMirror-lint-markers']
  }
  @ViewChildren(CodemirrorComponent) codeMirrors: QueryList<CodemirrorComponent>;
  constructor(
    public dialogRef: MatDialogRef<SchemaPropertyDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data) {
    if (this.data) {
      this.getSchema();
    }
  }

  getSchema() {
    this.schemaProperty = [];
    for (let type of this.data.types) {
      if (schemaTypes[type]) {
        this.schemaProperty.push({ type, data: JSON.stringify(schemaTypes[type], null, 1) })
      }
    }
  }


  ngOnInit(): void {
  }

  refreshCodeMirror() {
    setTimeout(() => {
      this.codeMirrors.toArray().forEach(c => c.codeMirror.refresh())
    }, 200);
  }

  ngAfterViewInit() {
    this.refreshCodeMirror();
  }

}
