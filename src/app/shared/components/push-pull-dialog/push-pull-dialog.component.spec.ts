import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PushPullDialogComponent } from './push-pull-dialog.component';

describe('PushPullDialogComponent', () => {
  let component: PushPullDialogComponent;
  let fixture: ComponentFixture<PushPullDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PushPullDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PushPullDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
