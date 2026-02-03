import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobTrigggerComponent } from './job-triggger.component';

describe('JobTrigggerComponent', () => {
  let component: JobTrigggerComponent;
  let fixture: ComponentFixture<JobTrigggerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobTrigggerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobTrigggerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
