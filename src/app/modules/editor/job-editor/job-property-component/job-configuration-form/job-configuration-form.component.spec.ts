import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobConfigurationFormComponent } from './job-configuration-form.component';

describe('JobConfigurationFormComponent', () => {
  let component: JobConfigurationFormComponent;
  let fixture: ComponentFixture<JobConfigurationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobConfigurationFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobConfigurationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
