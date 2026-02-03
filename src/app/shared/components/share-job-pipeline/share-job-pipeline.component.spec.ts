import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareJobPipelineComponent } from './share-job-pipeline.component';

describe('ShareJobPipelineComponent', () => {
  let component: ShareJobPipelineComponent;
  let fixture: ComponentFixture<ShareJobPipelineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShareJobPipelineComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShareJobPipelineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
