import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild
} from '@angular/core';
declare var draw: any;
declare var $: any;

@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.css']
})
export class LineChartComponent implements OnInit, OnChanges {

  @Input() data;
  @Input() min;
  @Input() max;
  filteredData;
  constructor() { }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data != null && changes.data !== undefined) {
      const change = changes.data;
      const curValue = change.currentValue;
      this.filteredData = curValue;
    }
    setTimeout(() => {
      draw("LineChart", this.filteredData);
      $(".chartName").change(function () {
        draw(this.value);
      });
    }, 2000);
  }
}