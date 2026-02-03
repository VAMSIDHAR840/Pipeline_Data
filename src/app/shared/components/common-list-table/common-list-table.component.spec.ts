import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonListTableComponent } from './common-list-table.component';

describe('CommonListTableComponent', () => {
  let component: CommonListTableComponent;
  let fixture: ComponentFixture<CommonListTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CommonListTableComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommonListTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
