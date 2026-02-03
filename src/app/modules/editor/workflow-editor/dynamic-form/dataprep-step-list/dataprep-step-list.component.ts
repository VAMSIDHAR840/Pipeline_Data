import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-dataprep-step-list',
  templateUrl: './dataprep-step-list.component.html',
  styleUrls: ['./dataprep-step-list.component.css']
})
export class DataprepStepListComponent implements OnInit {
  displayedColumns = ['id', 'step', 'column'];
  @Input('data') dataSource
  spans = [];
  constructor() { }

  ngOnInit(): void { }
  ngOnChanges(changes: SimpleChanges) {
    this.cacheSpan('id', d => d.id);
  }
  cacheSpan(key, accessor) {
    if (this.dataSource && this.dataSource.data) {
      for (let i = 0; i < this.dataSource.data.length;) {
        let currentValue = accessor(this.dataSource.data[i]);
        let count = 1;
        for (let j = i + 1; j < this.dataSource.data.length; j++) {
          if (currentValue != accessor(this.dataSource.data[j])) {
            break;
          }
          count++;
        }
        if (!this.spans[i]) {
          this.spans[i] = {};
        }
        this.spans[i][key] = count;
        i += count;
      }
    }
  }

  getRowSpan(col, index) {
    return this.spans[index] && this.spans[index][col];
  }

}
