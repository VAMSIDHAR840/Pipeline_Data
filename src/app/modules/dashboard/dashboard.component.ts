import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { DashboardDataService } from './dashboard-data.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  selectedType = 'Job';
  resourceType = 'node';
  fromDate: FormControl = new FormControl('');
  toDate: FormControl = new FormControl('');

  constructor(private dashboardService: DashboardDataService, private router: Router) { }

  ngOnInit(): void {
    this.dashboardService.dateFilter.subscribe(result => {
      if (result) {
        this.fromDate.setValue(result.from);
        this.toDate.setValue(result.to);
      }
    })
    this.selectedType = this.router.url.includes('job') ? 'Job' : this.router.url.includes('pipeline') ? 'Pipeline' : 'Resource';
    this.resourceType = this.router.url.includes('resource') ? 'resource' : 'node';
  }

  changeType(type) {
    this.resourceType = 'node';
    this.selectedType = type;
    this.dashboardService.setRefreshData(false);
  }

  refreshData() {
    this.dashboardService.setRefreshData(true);
  }

  onDateChange() {
    const filterData = { type: this.selectedType, from: this.fromDate.value, to: this.toDate.value }
    this.dashboardService.setDateFilter(filterData);
  }

  onChangeResourceType() {
    this.router.navigateByUrl(`dashboard/${this.resourceType}`)
  }
} 