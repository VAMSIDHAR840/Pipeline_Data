import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstanceLogsComponent } from './instance-logs.component';

describe('InstanceLogsComponent', () => {
  let component: InstanceLogsComponent;
  let fixture: ComponentFixture<InstanceLogsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstanceLogsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstanceLogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
