import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvanceLogPanelComponent } from './advance-log-panel.component';

describe('AdvanceLogPanelComponent', () => {
  let component: AdvanceLogPanelComponent;
  let fixture: ComponentFixture<AdvanceLogPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdvanceLogPanelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdvanceLogPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
