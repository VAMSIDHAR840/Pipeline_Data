import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PodLogsComponent } from './pod-logs.component';

describe('PodLogsComponent', () => {
  let component: PodLogsComponent;
  let fixture: ComponentFixture<PodLogsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PodLogsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PodLogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
