import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataprepStepListComponent } from './dataprep-step-list.component';

describe('DataprepStepListComponent', () => {
  let component: DataprepStepListComponent;
  let fixture: ComponentFixture<DataprepStepListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DataprepStepListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataprepStepListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
