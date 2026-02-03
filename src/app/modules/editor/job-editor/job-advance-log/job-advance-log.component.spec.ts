import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobAdvanceLogComponent } from './job-advance-log.component';

describe('JobAdvanceLogComponent', () => {
  let component: JobAdvanceLogComponent;
  let fixture: ComponentFixture<JobAdvanceLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobAdvanceLogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobAdvanceLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
