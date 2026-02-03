import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipelineMonitorCompExpandComponent } from './pipeline-monitor-comp-expand.component';

describe('PipelineMonitorCompExpandComponent', () => {
  let component: PipelineMonitorCompExpandComponent;
  let fixture: ComponentFixture<PipelineMonitorCompExpandComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PipelineMonitorCompExpandComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PipelineMonitorCompExpandComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
