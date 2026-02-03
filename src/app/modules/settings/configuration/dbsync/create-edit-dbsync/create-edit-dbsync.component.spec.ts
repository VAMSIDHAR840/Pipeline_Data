import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateEditDbsyncComponent } from './create-edit-dbsync.component';

describe('CreateEditDbsyncComponent', () => {
  let component: CreateEditDbsyncComponent;
  let fixture: ComponentFixture<CreateEditDbsyncComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateEditDbsyncComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateEditDbsyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
