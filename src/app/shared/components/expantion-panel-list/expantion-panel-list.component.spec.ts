import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpantionPanelListComponent } from './expantion-panel-list.component';

describe('ExpantionPanelListComponent', () => {
  let component: ExpantionPanelListComponent;
  let fixture: ComponentFixture<ExpantionPanelListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExpantionPanelListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExpantionPanelListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
