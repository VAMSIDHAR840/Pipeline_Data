import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PodLogListComponent } from './pod-log-list.component';

describe('PodLogListComponent', () => {
  let component: PodLogListComponent;
  let fixture: ComponentFixture<PodLogListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PodLogListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PodLogListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
