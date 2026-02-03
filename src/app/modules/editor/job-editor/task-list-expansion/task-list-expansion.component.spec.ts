import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskListExpansionComponent } from './task-list-expansion.component';

describe('TaskListExpansionComponent', () => {
  let component: TaskListExpansionComponent;
  let fixture: ComponentFixture<TaskListExpansionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TaskListExpansionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskListExpansionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
