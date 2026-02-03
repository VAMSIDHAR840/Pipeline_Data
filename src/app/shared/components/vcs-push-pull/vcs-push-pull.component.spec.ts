import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VcsPushPullComponent } from './vcs-push-pull.component';

describe('VcsPushPullComponent', () => {
  let component: VcsPushPullComponent;
  let fixture: ComponentFixture<VcsPushPullComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VcsPushPullComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VcsPushPullComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
