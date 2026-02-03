import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListJobBaseinfoComponent } from './list-job-baseinfo.component';

describe('ListJobBaseinfoComponent', () => {
  let component: ListJobBaseinfoComponent;
  let fixture: ComponentFixture<ListJobBaseinfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListJobBaseinfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListJobBaseinfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
