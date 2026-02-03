import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
declare var draw: any;
declare var $: any;

@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.css']
})
export class PieChartComponent implements OnChanges {
  @Input() data;
  filteredData;
  @Input() divId;

  constructor() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data != null && changes.data !== undefined) {
      const change = changes.data;
      const curValue = change.currentValue;
      this.filteredData = curValue;
      this.drawChart();
    }
  }

  drawChart() {
    if (this.filteredData && this.divId) {
      draw("PieChart", this.filteredData, this.divId);
      $(".chartName").change(function () {
        draw(this.value);
      });
    }
  }
}
