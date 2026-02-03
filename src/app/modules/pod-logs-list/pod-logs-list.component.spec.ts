import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PodLogsListComponent } from './pod-logs-list.component';

describe('PodLogsListComponent', () => {
  let component: PodLogsListComponent;
  let fixture: ComponentFixture<PodLogsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PodLogsListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PodLogsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
