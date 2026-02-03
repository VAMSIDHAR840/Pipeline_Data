import { Component, Input, OnChanges, OnInit } from '@angular/core';

@Component({
  selector: 'app-custom-progress',
  templateUrl: './custom-progress.component.html',
  styleUrls: ['./custom-progress.component.css']
})
export class CustomProgressComponent implements OnChanges {
  @Input() nzPercent: number = 0;
  @Input() size: number = 100;
  @Input() strokeWidth: number = 10;

  radius: number;
  circumference: number;
  center: number;
  offset: number;
  progressColor: string;

  constructor() {
    this.updateDimensions();
  }

  ngOnChanges(): void {
    this.updateDimensions();
    this.updateProgress();
  }

  private updateDimensions(): void {
    this.radius = (this.size - this.strokeWidth) / 2;
    this.circumference = 2 * Math.PI * this.radius;
    this.center = this.size / 2;
  }

  private updateProgress(): void {
    if (this.nzPercent >= 100) {
      this.progressColor = '#ff4d4f';
      this.offset = 0;
    } else {
      this.progressColor = '#1890ff';
      const progress = this.nzPercent / 100;
      this.offset = this.circumference - progress * this.circumference;
    }
  }
}
