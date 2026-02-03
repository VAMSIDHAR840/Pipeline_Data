import {
  Component,
  Input,
  OnChanges,
  SimpleChanges
} from '@angular/core';
declare var draw: any;
declare var $: any;

@Component({
  selector: 'app-timeline-chart',
  templateUrl: './timeline-chart.component.html',
  styleUrls: ['./timeline-chart.component.css']
})

export class TimelineChartComponent implements OnChanges {

  @Input() data;
  @Input() divId;
  filteredData;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data && changes.data != null && changes.data !== undefined) {
      const change = changes.data;
      const curValue = change.currentValue;
      this.filteredData = curValue;
      this.drawChart();
    }
  }

  drawChart() {
    if (this.filteredData && this.divId) {
      draw("TimelineChart", this.filteredData, this.divId, false, '');
      $(".chartName").change(function () {
        draw(this.value);
      });
    }
  }
}