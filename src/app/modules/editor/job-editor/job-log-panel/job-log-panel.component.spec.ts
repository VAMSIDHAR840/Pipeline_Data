import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobLogPanelComponent } from './job-log-panel.component';

describe('JobLogPanelComponent', () => {
  let component: JobLogPanelComponent;
  let fixture: ComponentFixture<JobLogPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobLogPanelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobLogPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
