import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPropertyComponentComponent } from './job-property-component.component';

describe('JobPropertyComponentComponent', () => {
  let component: JobPropertyComponentComponent;
  let fixture: ComponentFixture<JobPropertyComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobPropertyComponentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobPropertyComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
