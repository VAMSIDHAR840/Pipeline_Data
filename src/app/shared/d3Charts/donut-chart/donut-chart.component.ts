import { Component, ElementRef, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-donut-chart',
  templateUrl: './donut-chart.component.html',
  styleUrls: ['./donut-chart.component.css']
})
export class DonutChartComponent implements OnInit {
  @ViewChild('donutChart', { static: true }) private chartContainer!: ElementRef;
  @Input('data') data: any[];
  @Input('properties') properties: any;

    constructor(private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void { }

  ngOnChanges() {
    this.createDonutChart();
  }

  private createDonutChart(): void {

    d3.select(this.chartContainer.nativeElement).selectAll('svg').remove();

    const width = this.properties?.width;
    const height = this.properties?.height;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(this.chartContainer.nativeElement)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', 'translate(' + width / 2 + ',' + height / 2 + ')');

    svg.append("g").attr("class", "labels");
    svg.append("g").attr("class", "lines");

    const arc = d3.arc()
      .outerRadius(radius - this.properties?.outerRadius)
      .innerRadius(radius - this.properties?.innerRadius);

    const outerArc = d3
      .arc()
      .innerRadius(radius * 0.9)
      .outerRadius(radius * 0.9);

    const pie = d3.pie()
      .sort(null)
      .value((d: any) => d.value);

    const total = this.data.reduce((sum, d) => sum + d.value, 0);

    svg.append('text')
      .attr('class', 'total-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .style('fill', 'gray')
      .style('font-size', '17px')
      .style('font-weight', '700')
      .text(total);

    const g = svg.selectAll('.arc')
      .data(pie(this.data))
      .enter().append('g')
      .attr('class', 'arc')
      .on('mouseover', (event, d) => this.handleDotMouseOver(event, d))
      .on('mouseout', (event, d) => this.handleDotMouseOut(event, d));

    g.append('path')
      .attr('d', arc)
      .style('fill', (d: any) => d.data.color)
      .style('opacity', .7)
      .style('filter', 'drop-shadow(0 5px 5px  rgba(0,0,0,.25))')
      .transition()
      .duration(0)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function (t) {
          return arc(interpolate(t));
        };
      });

    // g.append('text')
    // .attr('transform', (d: any) => 'translate(' + arc.centroid(d) + ')')
    // .attr('dy', '.35em')
    // .style('text-anchor', 'middle')
    // .style('fill', 'white')
    // .style('font-size', '10px')
    // .text((d: any) => d.data.value || '');

    const polyline = svg.select(".lines")
      .selectAll("polyline")
      .data(pie(this.data))
      .enter()
      .append("polyline")
      .style('opacity', .3)
      .style('stroke', 'black')
      .style('stroke-width', '1.3px')
      .style('fill', 'none')
      .attr("points", function (d) {
        if (d.data.value) {
          const pos = outerArc.centroid(d);
          pos[0] = radius * 0.95 * (midAngle(d) < Math.PI ? 1 : -1);
          return [arc.centroid(d), outerArc.centroid(d), pos];
        }
      });

    // Append text at the end of each polyline
    const text = svg.select(".lines")
      .selectAll("text")
      .data(pie(this.data))
      .enter()
      .append("text")
      .attr("dy", ".35em")
      .style('opacity', .5)
      .style("font-size", "12px")
      .style("fill", "black")
      .style("font-weight", "bold")
      .attr("transform", function (d) {
        if (d.data.value) {
          const pos = outerArc.centroid(d);
          pos[0] = radius * 0.95 * (midAngle(d) < Math.PI ? 1 : -1);
          return "translate(" + pos + ")";
        }
      })
      .attr("text-anchor", function (d) {
      if (d.data.value && navigator.language !== 'ar' ){
          return midAngle(d) < Math.PI ? "start" : "end";
      }else{
        return midAngle(d) < Math.PI ? "end" : "start";
      } 
      })
      .text(function (d) {
        // Return the value or label you want to display at the end of each polyline
        if (d.data.value)
          return d.data.value;
      });

    function midAngle(d) {
      return d.startAngle + (d.endAngle - d.startAngle) / 2;
    }

  }

  handleDotMouseOver(event: MouseEvent, data: any): void {
    // Add hover animation
    d3.select(event.target)
      .transition()
      .duration(200)

    let name = `pipelineAllData.sameNames.${data.data.key.toLowerCase()}`
    
    // Show tooltip with data
    d3.select(this.chartContainer.nativeElement)
      .append('div')
      .attr('class', 'char_tooltip')
      .style('position', 'fixed')
      .style('background-color', 'rgb(0 0 0 / 75%)')
      .style('border-radius', '5px')
      .style('transition', '1s')
      .style('padding', '7px')
      .style('color', '#fff')
      .style('font-size', '9px')
      .style('left', event.pageX + 10 + 'px')
      .style('top', event.pageY - 15 + 'px')
      .html(` 
      <div style="padding-bottom: 3px; border-bottom: 1px solid gray; display: flex; align-items: center; justify-content:center;">
        <div style="border: 1px solid gray; width: 8px; height: 8px; border-radius: 50%;margin-right:5px; background-color: ${data.data.color};"></div> ${this.TranslatePipeService.BDBtranslateService(name)}
      </div>
      <div style="margin-top:3px; text-align: left;">
        <div> Value : ${data.data.value}</div>
      </div>`
      );
  }

  handleDotMouseOut(event: MouseEvent, data: { date: Date; value: number }): void {
    // Remove hover animation 
    d3.select(event.target)
      .transition()
      .duration(200)

    // Remove tooltip
    d3.select('.char_tooltip').remove();
  }

}
