import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-custom-loader',
  templateUrl: './custom-loader.component.html',
  styleUrls: ['./custom-loader.component.css']
})
export class CustomLoaderComponent implements OnInit {

  constructor() { }

  @Input() row: Number;
  @Input() column: Number;
  @Input() hideTitle: boolean;
  @Input() type: string;

  rows: number[] = [];
  columns: number[] = [];

  ngOnInit(): void {
  }

  ngOnChanges(): void {
    this.rows = Array(this.row || 1).fill(0).map((x, i) => i);
    this.columns = Array(this.column || 1).fill(0).map((x, i) => i);
  }

}
