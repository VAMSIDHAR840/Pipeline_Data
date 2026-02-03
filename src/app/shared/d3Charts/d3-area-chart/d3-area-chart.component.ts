import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-d3-area-chart',
  templateUrl: './d3-area-chart.component.html',
  styleUrls: ['./d3-area-chart.component.css']
})
export class D3AreaChartComponent implements OnInit {
  @ViewChild('chart', { static: true }) private chartContainer!: ElementRef;
  @Input('data') data: any[];
  @Input('dataProperties') dataProperties: any;
  margin = { top: 10, right: 30, bottom: 30, left: 50 };
  width = 0
  height = 0

  constructor() { }

  ngOnInit(): void { }

  ngOnChanges() {
    this.createAreaChart();
  }

  private createAreaChart(): void {
    d3.select(this.chartContainer.nativeElement).selectAll('svg').remove();

    const parentElement = this.chartContainer.nativeElement;
    this.width = parentElement.clientWidth
    this.height = parentElement.clientHeight
    const width = this.width - this.margin.left - this.margin.right;
    const height = this.height - this.margin.top - this.margin.bottom;
    const datasets = this.data;

    const formattedDatasets = datasets.map(dataset =>
      dataset.map(entry => ({
        ...entry,
        formattedDate: new Date(entry.date).toLocaleString('en-US', {
          year: '2-digit',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: true
        })
      }))
    );

    // append the svg object to the body of the page
    const svg = d3.select(this.chartContainer.nativeElement)
      .append('svg')
      .attr('width', width + this.margin.left + this.margin.right - 10)
      .attr('height', height + this.margin.top + this.margin.bottom)
      .append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    const allDates = formattedDatasets.reduce((acc, dataset) => acc.concat(dataset.map(d => d.date)), []);
    const startDate = d3.min(allDates);
    const endDate = d3.max(allDates);

    const formatDate = d3.timeFormat("%-I:%M:%S");

    // Create X scale and axis
    const x = d3.scaleTime()
      .domain([startDate, endDate])
      .range([0, width]);

    // Append X axis to SVG
    svg.append('g')
      .attr('transform', `translate(0, ${height + 10})`)
      .attr('fill-opacity', 0.6)
      .call(d3.axisBottom(x)
        .ticks(d3.timeSecond.every(10))
        .ticks(5)
        .tickFormat(formatDate)
        .tickSizeOuter(0))
      .select('.domain').remove();

    // Create Y scale and axis
    const maxYValue = d3.max(formattedDatasets.flat(), d => d.value) || 1;

    const y = d3.scaleLinear()
      .domain([0, maxYValue * 1.2])
      .range([height, 0]);

    // Append Y axis to SVG
    svg.append('g')
      .attr('transform', 'translate(0, 0)')
      .attr('fill-opacity', 0.6)
      .call(d3.axisLeft(y)
        .ticks(5) // Specify the number of ticks
        .tickSizeOuter(0))
      .select('.domain').remove();

    // Remove tick lines
    svg.selectAll('.tick line')
      .remove();

    // Add background grid lines
    svg.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .attr('stroke-dasharray', 7)
      .attr('transform', `translate(0, 0)`)
      .call(d3.axisLeft(y)
        .ticks(5)
        .tickSize(-width)
        .tickFormat('')
      )
      .select('.domain').remove();

    let allVisibleData = [];
    formattedDatasets.forEach((customData, index) => {
      // Add the line
      const label = this.getKey(index);
      const isHide = this.dataProperties?.hideType.includes(label);
      if (!isHide) {
        allVisibleData = [...allVisibleData, ...customData];

        svg.append('path')
          .datum(customData)
          .attr('fill', 'none')
          .attr('stroke', this.getColor(index))
          .attr('stroke-width', 1.5)
          .attr('filter', `drop-shadow(0px 2px 2px rgb(0 0 0 / 0.3))`)
          .attr('d', d3.line()
            .x(d => x(d.date))
            .y(d => y(d.value))
            .curve(d3.curveCardinal.tension(.5))
          )

        // Add each points
        svg.selectAll(`myCircles-${index}`)
          .data(customData)
          .join('circle')
          .attr('fill', this.getColor(index))
          .attr('stroke', 'none')
          .attr('z-index', '9')
          .attr('cx', d => x(d.date))
          .attr('cy', d => y(d.value))
          .attr('r', 2.5)
          .on('mouseover', (event, d) => this.handleDotMouseOver(event, d, index))
          .on('mouseout', (event, d) => this.handleDotMouseOut(event, d));
      }
    });

    const averageValue = d3.mean(allVisibleData, d => d.value);
    const meanValue = averageValue.toFixed(3);

    // Add a horizontal line to indicate reqValue
    if (this.dataProperties.type !== 'nodeMetrics') {
      svg.append('line')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', y(meanValue))
        .attr('y2', y(meanValue))
        .attr('stroke', meanValue > this.dataProperties.reqValue ? 'green' : 'red')
        .attr('stroke-width', 2.7)
        .attr('stroke-dasharray', '4 2');
    }

    // Add label to the max value line
    if (this.dataProperties.type !== 'nodeMetrics') {
      svg.append('text')
        .attr('x', width - 45 - (meanValue.toString().length * 5.5))
        .attr('y', y(meanValue) - 5)
        .attr('fill', meanValue > this.dataProperties.reqValue ? 'green' : 'red')
        .style('font-size', '10px')
        .style('font-weight', 'bold')
        .text(`Average: ${meanValue}`);
    }

    // Add a horizontal line to indicate reqValue
    if (this.dataProperties.type !== 'nodeMetrics') {
      svg.append('line')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', y(this.dataProperties.reqValue))
        .attr('y2', y(this.dataProperties.reqValue))
        .attr('stroke', 'blue')
        .attr('stroke-width', .7)
        .attr('stroke-dasharray', '4 2');
    }

    // Add label to the max value line
    if (this.dataProperties.type !== 'nodeMetrics') {
      svg.append('text')
        .attr('x', width - 45 - (this.dataProperties.reqValue.toString().length * 5.5))
        .attr('y', y(this.dataProperties.reqValue) - 5)
        .attr('fill', 'blue')
        .style('font-size', '10px')
        .text(`Request: ${this.dataProperties.reqValue}`);
    }
  }

  // Helper function to get color based on index
  private getColor(index: number): string {
    const colors = this.dataProperties.colors;
    return colors[index % colors.length];
  }

  private getKey(index: number): string {
    const colors = this.dataProperties.types;
    return colors[index % colors.length];
  }

  private handleDotMouseOver(event: MouseEvent, data: { date: Date; value: number, formattedDate: string }, idx: number): void {
    // Add hover animation
    d3.select(event.target)
      .transition()
      .duration(200)
      .attr('r', 6);

    // Calculate tooltip position based on mouse coordinates
    const x = event.pageX - 70;
    const y = event.pageY + 10;

    // Show tooltip with data
    d3.select(this.chartContainer.nativeElement)
      .append('div')
      .attr('class', 'char_tooltip')
      .style('position', 'fixed')
      .style('background-color', 'rgb(0 0 0 / 75%)')
      .style('border-radius', '5px')
      .style('padding', '7px')
      .style('color', '#fff')
      .style('font-size', '9px')
      .style('left', `${x}px`)
      .style('top', `${y}px`)
      .html(`
        <div style="padding-bottom: 3px; border-bottom: 1px solid gray; display: flex; align-items: center; justify-content:center;">
          <div style="border: 1px solid gray; width: 8px; height: 8px; border-radius: 50%;margin-right:5px; background-color: ${this.getColor(idx)};"></div> ${this.getKey(idx)}
        </div>
        <div style="margin-top:3px; text-align: left;">
          <div>Date : ${data.formattedDate}</div>
          <div>Value : ${data.value}</div>
        </div>`
      );
  }

  private handleDotMouseOut(event: MouseEvent, data: { date: Date; value: number, formattedDate: string }): void {
    // Remove hover animation 
    d3.select(event.target)
      .transition()
      .duration(200)
      .attr('r', 3);

    // Remove tooltip
    d3.select('.char_tooltip').remove();
  }

}
