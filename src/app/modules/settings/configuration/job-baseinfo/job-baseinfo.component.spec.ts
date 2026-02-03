import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobBaseinfoComponent } from './job-baseinfo.component';

describe('JobBaseinfoComponent', () => {
  let component: JobBaseinfoComponent;
  let fixture: ComponentFixture<JobBaseinfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobBaseinfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobBaseinfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
