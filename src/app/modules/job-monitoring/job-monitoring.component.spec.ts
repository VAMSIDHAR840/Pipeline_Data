import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobMonitoringComponent } from './job-monitoring.component';

describe('JobMonitoringComponent', () => {
  let component: JobMonitoringComponent;
  let fixture: ComponentFixture<JobMonitoringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobMonitoringComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobMonitoringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
