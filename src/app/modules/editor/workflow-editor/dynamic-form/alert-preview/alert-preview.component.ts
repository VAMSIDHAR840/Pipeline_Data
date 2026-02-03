import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-alert-preview',
  templateUrl: './alert-preview.component.html',
  styleUrls: ['./alert-preview.component.css']
})
export class AlertPreviewComponent {
  @Input() component;
  @Input() data;
  titleStyle = { 'font-size': '15px', 'font-weight': '600' }
  subtitleStyle = { 'font-size': '12px' }
  textStyle = { 'font-size': '15px', margin: '10px 0' }
  factName = { 'font-size': '15px', 'font-weight': '600' }
  factValue = { 'font-size': '15px' }
  slackTitle = { 'font-size': '15px', 'font-weight': '600' }
  slackText = { 'font-size': '14px' }
  slackFooter = { 'font-size': '12px' }
  constructor() { }

  ngOnChanges(changes) { }

  getColor(color: string) {
    if (color) {
      const isColor = color.charAt(0);
      return isColor === '#' ? color : ('#' + color);
    }
  }

}
