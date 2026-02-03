import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormJobBaseinfoComponent } from './form-job-baseinfo.component';

describe('FormJobBaseinfoComponent', () => {
  let component: FormJobBaseinfoComponent;
  let fixture: ComponentFixture<FormJobBaseinfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormJobBaseinfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormJobBaseinfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
