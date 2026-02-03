import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipelineTopicsComponent } from './pipeline-topics.component';

describe('PipelineTopicsComponent', () => {
  let component: PipelineTopicsComponent;
  let fixture: ComponentFixture<PipelineTopicsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PipelineTopicsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PipelineTopicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
